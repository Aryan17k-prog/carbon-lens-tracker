from __future__ import annotations

import logging
import uuid
from datetime import date, datetime, timedelta
from typing import Any

from app.core.supabase import get_supabase
from app.models.calculator import CommuteType, DietType, EmissionBreakdown
from app.models.gamification import (
    BadgeId,
    ChallengeType,
    DailyChallenge,
    GamificationStatus,
    xp_to_level,
)

logger = logging.getLogger(__name__)

_XP_DAILY_LOG = 50
_XP_STREAK_BONUS = 25
_XP_CHALLENGE_COMPLETE = 100
_XP_BADGE_UNLOCK = 200

_DAILY_CHALLENGES = [
    DailyChallenge(
        id="challenge_log",
        challenge_type=ChallengeType.LOG_ACTIVITY,
        title="Daily Tracker",
        description="Log your carbon footprint for today",
        xp_reward=100,
    ),
    DailyChallenge(
        id="challenge_ev",
        challenge_type=ChallengeType.USE_EV,
        title="Zero-Emission Commute",
        description="Use an EV, bike, or walk for your commute today",
        xp_reward=150,
    ),
    DailyChallenge(
        id="challenge_vegan",
        challenge_type=ChallengeType.EAT_VEGAN,
        title="Plant-Powered Day",
        description="Go fully plant-based for today's meals",
        xp_reward=120,
    ),
    DailyChallenge(
        id="challenge_flights",
        challenge_type=ChallengeType.ZERO_FLIGHTS,
        title="Flight-Free Day",
        description="Commit to no flights today",
        xp_reward=80,
    ),
]


def _check_badge_conditions(
    user_id: str,
    breakdown: EmissionBreakdown,
    commute_type: CommuteType,
    diet_type: DietType,
    log_count: int,
    streak: int,
    vegan_count: int,
    existing_badges: set[str],
) -> list[BadgeId]:
    """Return list of newly earned badge IDs."""
    new_badges: list[BadgeId] = []

    def _award(badge: BadgeId) -> None:
        if badge.value not in existing_badges:
            new_badges.append(badge)

    if log_count == 1:
        _award(BadgeId.GREEN_SPROUT)
    if streak >= 7:
        _award(BadgeId.ECO_WARRIOR)
        _award(BadgeId.WEEK_STREAK)
    if streak >= 30:
        _award(BadgeId.MONTH_STREAK)
    if commute_type == CommuteType.EV:
        _award(BadgeId.SOLAR_RIDER)
    if vegan_count >= 3:
        _award(BadgeId.PLANT_POWERED)
    if breakdown.flights_kg == 0:
        _award(BadgeId.SKY_GUARDIAN)

    return new_badges


async def process_gamification(
    user_id: str,
    breakdown: EmissionBreakdown,
    commute_type: CommuteType,
    diet_type: DietType,
) -> tuple[int, list[BadgeId]]:
    """
    Process XP and badge logic for a new activity log.
    Returns (xp_earned, new_badges).
    """
    supabase = get_supabase()
    xp_earned = _XP_DAILY_LOG

    try:
        # --- Fetch existing data ---
        logs_resp = (
            supabase.table("activity_logs")
            .select("id, logged_at, commute_type, diet_type")
            .eq("user_id", user_id)
            .order("logged_at", desc=True)
            .execute()
        )
        logs: list[dict[str, Any]] = logs_resp.data or []
        log_count = len(logs) + 1  # +1 for the current log being processed

        # --- Streak calculation ---
        streak = _calculate_streak(logs)
        if streak > 0:
            xp_earned += _XP_STREAK_BONUS

        # --- Vegan log count ---
        vegan_count = sum(1 for log in logs if log.get("diet_type") == "vegan")
        if diet_type == DietType.VEGAN:
            vegan_count += 1

        # --- Existing badges ---
        badges_resp = (
            supabase.table("user_badges")
            .select("badge_id")
            .eq("user_id", user_id)
            .execute()
        )
        existing_badges = {b["badge_id"] for b in (badges_resp.data or [])}

        # --- Check new badges ---
        new_badges = _check_badge_conditions(
            user_id=user_id,
            breakdown=breakdown,
            commute_type=commute_type,
            diet_type=diet_type,
            log_count=log_count,
            streak=streak,
            vegan_count=vegan_count,
            existing_badges=existing_badges,
        )

        # --- Award badges ---
        if new_badges:
            xp_earned += len(new_badges) * _XP_BADGE_UNLOCK
            badge_rows = [
                {"id": str(uuid.uuid4()), "user_id": user_id, "badge_id": b.value}
                for b in new_badges
            ]
            supabase.table("user_badges").insert(badge_rows).execute()

        return xp_earned, new_badges

    except Exception as exc:
        logger.error("Gamification processing error: %s", exc)
        return xp_earned, []


async def get_gamification_status(user_id: str) -> GamificationStatus:
    """Fetch full gamification status for a user."""
    supabase = get_supabase()

    try:
        # XP events
        xp_resp = (
            supabase.table("activity_logs")
            .select("xp_earned, logged_at")
            .eq("user_id", user_id)
            .execute()
        )
        logs = xp_resp.data or []
        total_xp = sum(log.get("xp_earned", 0) for log in logs)

        # Badges
        badges_resp = (
            supabase.table("user_badges")
            .select("badge_id")
            .eq("user_id", user_id)
            .execute()
        )
        badges_earned = [BadgeId(b["badge_id"]) for b in (badges_resp.data or [])]

        # Level
        level, level_name, xp_to_next = xp_to_level(total_xp)

        # Streak
        streak = _calculate_streak(logs)

        # Logs this week
        week_ago = (datetime.utcnow() - timedelta(days=7)).isoformat()
        logs_this_week = sum(1 for log in logs if log.get("logged_at", "") >= week_ago)

        # Active challenges (static daily challenges)
        active_challenges = _DAILY_CHALLENGES.copy()

        return GamificationStatus(
            user_id=user_id,
            total_xp=total_xp,
            level=level,
            level_name=level_name,
            xp_to_next_level=xp_to_next,
            current_streak=streak,
            badges_earned=badges_earned,
            active_challenges=active_challenges,
            logs_this_week=logs_this_week,
        )

    except Exception as exc:
        logger.error("Failed to fetch gamification status: %s", exc)
        return GamificationStatus(
            user_id=user_id,
            total_xp=0,
            level=0,
            level_name="Carbon Curious",
            xp_to_next_level=500,
            current_streak=0,
            badges_earned=[],
            active_challenges=_DAILY_CHALLENGES.copy(),
            logs_this_week=0,
        )


def _calculate_streak(logs: list[dict[str, Any]]) -> int:
    """Calculate current consecutive-day logging streak."""
    if not logs:
        return 0

    dates: set[date] = set()
    for log in logs:
        try:
            logged_at = log.get("logged_at", "")
            if logged_at:
                d = datetime.fromisoformat(logged_at.replace("Z", "+00:00")).date()
                dates.add(d)
        except Exception:
            continue

    streak = 0
    check_date = date.today()
    while check_date in dates:
        streak += 1
        check_date -= timedelta(days=1)
    return streak
