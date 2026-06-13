"""
Unit tests for the deterministic IPCC/EPA emission engine.
These tests require NO external API calls or environment variables.
"""
from __future__ import annotations

import pytest

from app.models.calculator import (
    CalculatorInput,
    CommuteType,
    DietType,
    FlightInput,
    FlightClass,
)
from app.services.emission_engine import (
    calculate_emissions,
    _calculate_electricity,
    _calculate_commute,
    _calculate_diet,
    _calculate_flight,
    _intensity_level,
)


class TestElectricityCalculation:
    def test_zero_kwh(self) -> None:
        assert _calculate_electricity(0) == 0.0

    def test_standard_household(self) -> None:
        # 300 kWh/month * 0.233 / 30 = 2.33 kg/day
        result = _calculate_electricity(300)
        assert abs(result - 2.33) < 0.001

    def test_high_consumption(self) -> None:
        result = _calculate_electricity(1000)
        assert result > 0


class TestCommuteCalculation:
    def test_cycling_zero_emission(self) -> None:
        assert _calculate_commute(50, CommuteType.CYCLING) == 0.0

    def test_walking_zero_emission(self) -> None:
        assert _calculate_commute(100, CommuteType.WALKING) == 0.0

    def test_petrol_round_trip(self) -> None:
        # 10 km one-way * 2 (round-trip) * 0.21 = 4.2 kg
        result = _calculate_commute(10, CommuteType.PETROL)
        assert abs(result - 4.2) < 0.001

    def test_ev_lower_than_petrol(self) -> None:
        ev = _calculate_commute(20, CommuteType.EV)
        petrol = _calculate_commute(20, CommuteType.PETROL)
        assert ev < petrol

    def test_diesel_vs_petrol(self) -> None:
        diesel = _calculate_commute(20, CommuteType.DIESEL)
        petrol = _calculate_commute(20, CommuteType.PETROL)
        assert diesel < petrol


class TestDietCalculation:
    def test_vegan_lowest(self) -> None:
        assert _calculate_diet(DietType.VEGAN) < _calculate_diet(DietType.VEGETARIAN)

    def test_meat_heavy_highest(self) -> None:
        assert _calculate_diet(DietType.MEAT_HEAVY) > _calculate_diet(DietType.OMNIVORE)

    def test_diet_ordering(self) -> None:
        order = [
            _calculate_diet(DietType.VEGAN),
            _calculate_diet(DietType.VEGETARIAN),
            _calculate_diet(DietType.PESCATARIAN),
            _calculate_diet(DietType.OMNIVORE),
            _calculate_diet(DietType.MEAT_HEAVY),
        ]
        assert order == sorted(order)


class TestFlightCalculation:
    def test_zero_distance(self) -> None:
        flight = FlightInput(distance_km=0, round_trip=False)
        assert _calculate_flight(flight) == 0.0

    def test_short_haul_higher_per_km_factor(self) -> None:
        short = FlightInput(distance_km=1000, round_trip=False)
        # 1000 km * 0.255 (short) * 1.9 RFI = 484.5
        result = _calculate_flight(short)
        assert abs(result - 484.5) < 1.0

    def test_round_trip_doubles(self) -> None:
        one_way = FlightInput(distance_km=1000, round_trip=False)
        round_trip = FlightInput(distance_km=1000, round_trip=True)
        assert abs(_calculate_flight(round_trip) - 2 * _calculate_flight(one_way)) < 0.001

    def test_business_class_doubles_economy(self) -> None:
        economy = FlightInput(distance_km=2000, flight_class=FlightClass.ECONOMY, round_trip=False)
        business = FlightInput(distance_km=2000, flight_class=FlightClass.BUSINESS, round_trip=False)
        assert abs(_calculate_flight(business) - 2 * _calculate_flight(economy)) < 0.001


class TestIntensityLevel:
    def test_low_below_5(self) -> None:
        assert _intensity_level(4.9) == "low"

    def test_medium_between_5_and_15(self) -> None:
        assert _intensity_level(10.0) == "medium"
        assert _intensity_level(5.0) == "medium"
        assert _intensity_level(15.0) == "medium"

    def test_high_above_15(self) -> None:
        assert _intensity_level(15.1) == "high"


class TestFullCalculation:
    def _base_input(self, **kwargs: object) -> CalculatorInput:
        defaults = dict(
            user_id="test-user-123",
            electricity_kwh_monthly=300,
            commute_km_daily=10,
            commute_type=CommuteType.PETROL,
            flights=[],
            diet_type=DietType.OMNIVORE,
        )
        defaults.update(kwargs)  # type: ignore[arg-type]
        return CalculatorInput(**defaults)  # type: ignore[arg-type]

    def test_breakdown_fields_populated(self) -> None:
        result = calculate_emissions(self._base_input())
        assert result.electricity_kg > 0
        assert result.commute_kg > 0
        assert result.diet_kg > 0
        assert result.total_daily_kg > 0

    def test_total_equals_sum_of_parts(self) -> None:
        result = calculate_emissions(self._base_input())
        expected = (
            result.electricity_kg
            + result.commute_kg
            + result.flights_kg
            + result.diet_kg
        )
        assert abs(result.total_daily_kg - expected) < 0.001

    def test_monthly_annual_ratios(self) -> None:
        result = calculate_emissions(self._base_input())
        assert abs(result.total_monthly_kg - result.total_daily_kg * 30) < 0.01
        assert abs(result.annual_kg - result.total_daily_kg * 365) < 0.1

    def test_ev_diet_vegan_produces_low_intensity(self) -> None:
        result = calculate_emissions(
            self._base_input(
                electricity_kwh_monthly=100,
                commute_km_daily=5,
                commute_type=CommuteType.EV,
                diet_type=DietType.VEGAN,
                flights=[],
            )
        )
        assert result.intensity_level == "low"

    def test_high_footprint_produces_high_intensity(self) -> None:
        result = calculate_emissions(
            self._base_input(
                electricity_kwh_monthly=2000,
                commute_km_daily=100,
                commute_type=CommuteType.PETROL,
                diet_type=DietType.MEAT_HEAVY,
                flights=[FlightInput(distance_km=5000, round_trip=True)],
            )
        )
        assert result.intensity_level == "high"
