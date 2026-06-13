from __future__ import annotations

from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class CommuteType(str, Enum):
    PETROL = "petrol"
    DIESEL = "diesel"
    HYBRID = "hybrid"
    EV = "ev"
    PUBLIC = "public"
    CYCLING = "cycling"
    WALKING = "walking"


class DietType(str, Enum):
    MEAT_HEAVY = "meat_heavy"
    OMNIVORE = "omnivore"
    PESCATARIAN = "pescatarian"
    VEGETARIAN = "vegetarian"
    VEGAN = "vegan"


class FlightClass(str, Enum):
    ECONOMY = "economy"
    BUSINESS = "business"
    FIRST = "first"


class FlightInput(BaseModel):
    distance_km: float = Field(ge=0, description="One-way flight distance in km")
    flight_class: FlightClass = FlightClass.ECONOMY
    round_trip: bool = True


class CalculatorInput(BaseModel):
    """Input payload for the emission calculation endpoint."""

    user_id: str = Field(..., description="Supabase user UUID")
    electricity_kwh_monthly: float = Field(
        ge=0, le=100_000, description="Monthly electricity consumption in kWh"
    )
    commute_km_daily: float = Field(
        ge=0, le=10_000, description="Daily one-way commute distance in km"
    )
    commute_type: CommuteType
    flights: list[FlightInput] = Field(default_factory=list, max_length=50)
    diet_type: DietType

    @model_validator(mode="after")
    def validate_ranges(self) -> "CalculatorInput":
        return self


class EmissionBreakdown(BaseModel):
    """Detailed kg CO₂ breakdown by category."""

    electricity_kg: float
    commute_kg: float
    flights_kg: float
    diet_kg: float
    total_daily_kg: float
    total_monthly_kg: float
    annual_kg: float

    intensity_level: Literal["low", "medium", "high"]


class CalculatorOutput(BaseModel):
    """Full response from the calculation endpoint."""

    breakdown: EmissionBreakdown
    activity_log_id: str
    xp_earned: int
    badges_unlocked: list[str] = Field(default_factory=list)
    ai_insight_pending: bool = False
