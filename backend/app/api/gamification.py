from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.core.supabase import get_supabase
from app.services.gamification_service import get_gamification_status
from app.models.gamification import GamificationStatus

router = APIRouter(prefix="/api/gamification", tags=["gamification"])


@router.get("/status", response_model=GamificationStatus)
async def gamification_status(user_id: str = Query(...)) -> GamificationStatus:
    """Return full gamification status for a user."""
    return await get_gamification_status(user_id)


@router.post("/challenge/complete")
async def complete_challenge(user_id: str, challenge_id: str) -> dict[str, object]:
    """Mark a daily challenge as completed and award XP."""
    supabase = get_supabase()
    try:
        supabase.table("daily_challenges").update({"completed": True}).eq(
            "user_id", user_id
        ).eq("id", challenge_id).execute()
        return {"success": True, "xp_awarded": 100}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
