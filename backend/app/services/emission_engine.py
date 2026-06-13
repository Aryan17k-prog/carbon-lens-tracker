from __future__ import annotations

from typing import Literal

from app.core.config import settings
from app.models.calculator import (
    CalculatorInput,
    CommuteType,
    DietType,
    EmissionBreakdown,
    FlightInput,
)

# Radiative Forcing Index for flights (IPCC 2021 uplift multiplier)
_FLIGHT_RFI = 1.9

# Business/First class multipliers
_FLIGHT_CLASS_MULTIPLIER: dict[str, float] = {
    "economy": 1.0,
    "business": 2.0,
    "first": 4.0,
}

# Commute factors that cannot be negative
_ZERO_EMISSION_COMMUTES = {CommuteType.CYCLING, CommuteType.WALKING}


def _calculate_electricity(kwh_monthly: float) -> float:
    """Convert monthly kWh to daily kg CO2."""
    return (kwh_monthly * settings.ef_electricity_kwh) / 30


def _calculate_commute(km_daily: float, commute_type: CommuteType) -> float:
    """Calculate daily commute CO2 in kg. Round-trip is 2×."""
    if commute_type in _ZERO_EMISSION_COMMUTES:
        return 0.0
    factor_map: dict[CommuteType, float] = {
        CommuteType.PETROL: settings.ef_petrol_km,
        CommuteType.DIESEL: settings.ef_diesel_km,
        CommuteType.HYBRID: settings.ef_hybrid_km,
        CommuteType.EV: settings.ef_ev_km,
        CommuteType.PUBLIC: 0.089,  # Bus/metro average (EPA)
    }
    factor = factor_map.get(commute_type, 0.0)
    # km_daily is one-way; round-trip = 2x
    return km_daily * 2 * factor


def _calculate_flight(flight: FlightInput) -> float:
    """Calculate kg CO2 for a single flight segment."""
    distance = flight.distance_km * (2 if flight.round_trip else 1)
    ef = (
        settings.ef_flight_short_km
        if distance < 3500
        else settings.ef_flight_long_km
    )
    class_multiplier = _FLIGHT_CLASS_MULTIPLIER.get(flight.flight_class.value, 1.0)
    return distance * ef * _FLIGHT_RFI * class_multiplier


def _calculate_diet(diet_type: DietType) -> float:
    """Return daily kg CO2 for given diet."""
    diet_map: dict[DietType, float] = {
        DietType.MEAT_HEAVY: settings.ef_diet_meat_heavy,
        DietType.OMNIVORE: settings.ef_diet_omnivore,
        DietType.PESCATARIAN: settings.ef_diet_pescatarian,
        DietType.VEGETARIAN: settings.ef_diet_vegetarian,
        DietType.VEGAN: settings.ef_diet_vegan,
    }
    return diet_map[diet_type]


def _intensity_level(daily_kg: float) -> Literal["low", "medium", "high"]:
    if daily_kg < 5:
        return "low"
    elif daily_kg <= 15:
        return "medium"
    return "high"


def calculate_emissions(data: CalculatorInput) -> EmissionBreakdown:
    """
    Deterministic, local emission engine using IPCC/EPA emission factors.
    All calculations are synchronous and require no external API calls.
    """
    electricity_daily = _calculate_electricity(data.electricity_kwh_monthly)
    commute_daily = _calculate_commute(data.commute_km_daily, data.commute_type)

    # Flights: total kg, then amortise over 30 days
    flights_total = sum(_calculate_flight(f) for f in data.flights)
    flights_daily = flights_total / 30

    diet_daily = _calculate_diet(data.diet_type)

    total_daily = round(electricity_daily + commute_daily + flights_daily + diet_daily, 4)
    total_monthly = round(total_daily * 30, 4)
    annual = round(total_daily * 365, 4)

    return EmissionBreakdown(
        electricity_kg=round(electricity_daily, 4),
        commute_kg=round(commute_daily, 4),
        flights_kg=round(flights_daily, 4),
        diet_kg=round(diet_daily, 4),
        total_daily_kg=total_daily,
        total_monthly_kg=total_monthly,
        annual_kg=annual,
        intensity_level=_intensity_level(total_daily),
    )
