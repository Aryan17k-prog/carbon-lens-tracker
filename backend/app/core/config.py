from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    supabase_url: str = Field(..., description="Supabase project URL")
    supabase_service_key: str = Field(..., description="Supabase service role key")
    gemini_api_key: str = Field("", description="Google Gemini API key")
    secret_key: str = Field(..., description="JWT signing secret")
    frontend_url: str = Field("http://localhost:5173", description="Frontend origin for CORS")

    # Emission Engine Factors (IPCC/EPA standard)
    ef_electricity_kwh: float = 0.233   # kg CO2 per kWh (global grid average)
    ef_petrol_km: float = 0.21          # kg CO2 per km
    ef_diesel_km: float = 0.17          # kg CO2 per km
    ef_hybrid_km: float = 0.105         # kg CO2 per km
    ef_ev_km: float = 0.053             # kg CO2 per km (grid-charged EV)
    ef_flight_short_km: float = 0.255   # kg CO2 per passenger-km (< 3500 km)
    ef_flight_long_km: float = 0.195    # kg CO2 per passenger-km (>= 3500 km)
    ef_diet_meat_heavy: float = 3.3     # kg CO2 per day
    ef_diet_omnivore: float = 2.5       # kg CO2 per day
    ef_diet_pescatarian: float = 1.9    # kg CO2 per day
    ef_diet_vegetarian: float = 1.7     # kg CO2 per day
    ef_diet_vegan: float = 1.1          # kg CO2 per day


settings = Settings()
