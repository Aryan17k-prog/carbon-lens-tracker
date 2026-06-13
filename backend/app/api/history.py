from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.core.supabase import get_supabase

router = APIRouter(prefix="/api/history", tags=["history"])


@router.get("")
async def get_history(
    user_id: str = Query(...),
    limit: int = Query(30, ge=1, le=100),
) -> dict[str, object]:
    """Return paginated activity log history for a user."""
    supabase = get_supabase()
    try:
        resp = (
            supabase.table("activity_logs")
            .select("*")
            .eq("user_id", user_id)
            .order("logged_at", desc=True)
            .limit(limit)
            .execute()
        )
        return {"logs": resp.data or [], "count": len(resp.data or [])}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/insight/{log_id}")
async def get_insight(log_id: str) -> dict[str, object]:
    """Fetch the AI insight for a specific activity log."""
    supabase = get_supabase()
    try:
        resp = (
            supabase.table("activity_logs")
            .select("ai_insight, total_co2_kg, logged_at")
            .eq("id", log_id)
            .single()
            .execute()
        )
        if not resp.data:
            raise HTTPException(status_code=404, detail="Log not found")
        return resp.data
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
