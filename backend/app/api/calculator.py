from __future__ import annotations

import uuid
from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException

from app.core.supabase import get_supabase
from app.models.calculator import CalculatorInput, CalculatorOutput
from app.services.emission_engine import calculate_emissions
from app.services.gamification_service import process_gamification
from app.services.gemini_service import generate_ai_insights

router = APIRouter(prefix="/api/calculate", tags=["calculator"])


@router.post("", response_model=CalculatorOutput)
async def calculate(payload: CalculatorInput, background_tasks: BackgroundTasks) -> CalculatorOutput:
    """
    Run deterministic emission calculation, store the activity log,
    process gamification, and trigger async Gemini insight generation.
    """
    # 1. Deterministic calculation (always works offline)
    breakdown = calculate_emissions(payload)

    # 2. Gamification
    xp_earned, new_badges = await process_gamification(
        user_id=payload.user_id,
        breakdown=breakdown,
        commute_type=payload.commute_type,
        diet_type=payload.diet_type,
    )

    # 3. Persist activity log to Supabase
    supabase = get_supabase()
    log_id = str(uuid.uuid4())
    log_row: dict[str, Any] = {
        "id": log_id,
        "user_id": payload.user_id,
        "electricity_kwh": payload.electricity_kwh_monthly,
        "commute_km": payload.commute_km_daily,
        "commute_type": payload.commute_type.value,
        "flights_km": sum(
            f.distance_km * (2 if f.round_trip else 1) for f in payload.flights
        ),
        "diet_type": payload.diet_type.value,
        "total_co2_kg": breakdown.total_daily_kg,
        "xp_earned": xp_earned,
    }
    try:
        supabase.table("activity_logs").insert(log_row).execute()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to save activity log: {exc}")

    # 4. Fire Gemini insight generation in background
    background_tasks.add_task(
        _store_ai_insight,
        log_id=log_id,
        breakdown=breakdown,
        commute_type=payload.commute_type.value,
        diet_type=payload.diet_type.value,
    )

    return CalculatorOutput(
        breakdown=breakdown,
        activity_log_id=log_id,
        xp_earned=xp_earned,
        badges_unlocked=[b.value for b in new_badges],
        ai_insight_pending=True,
    )


async def _store_ai_insight(
    log_id: str, breakdown: Any, commute_type: str, diet_type: str
) -> None:
    """Background task: generate and store Gemini AI insight."""
    try:
        supabase = get_supabase()
        insight = await generate_ai_insights(breakdown, commute_type, diet_type)
        supabase.table("activity_logs").update({"ai_insight": insight}).eq("id", log_id).execute()
    except Exception as exc:
        import logging
        logging.getLogger(__name__).error("Failed to store AI insight: %s", exc)
