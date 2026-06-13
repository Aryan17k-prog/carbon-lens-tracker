from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field


class BadgeId(str, Enum):
    GREEN_SPROUT = "green_sprout"
    ECO_WARRIOR = "eco_warrior"
    SOLAR_RIDER = "solar_rider"
    PLANT_POWERED = "plant_powered"
    CARBON_BUSTER = "carbon_buster"
    SKY_GUARDIAN = "sky_guardian"
    FIRST_STEP = "first_step"
    WEEK_STREAK = "week_streak"
    MONTH_STREAK = "month_streak"


class BadgeDefinition(BaseModel):
    id: BadgeId
    name: str
    description: str
    icon: str
    xp_reward: int


class ChallengeType(str, Enum):
    LOG_ACTIVITY = "log_activity"
    USE_EV = "use_ev"
    EAT_VEGAN = "eat_vegan"
    ZERO_FLIGHTS = "zero_flights"
    REDUCE_ELECTRICITY = "reduce_electricity"


class DailyChallenge(BaseModel):
    id: str
    challenge_type: ChallengeType
    title: str
    description: str
    xp_reward: int = 100
    completed: bool = False


class GamificationStatus(BaseModel):
    user_id: str
    total_xp: int
    level: int
    level_name: str
    xp_to_next_level: int
    current_streak: int
    badges_earned: list[BadgeId]
    active_challenges: list[DailyChallenge]
    logs_this_week: int


BADGE_DEFINITIONS: dict[BadgeId, BadgeDefinition] = {
    BadgeId.GREEN_SPROUT: BadgeDefinition(
        id=BadgeId.GREEN_SPROUT,
        name="Green Sprout",
        description="Logged your first carbon footprint",
        icon="🌱",
        xp_reward=200,
    ),
    BadgeId.ECO_WARRIOR: BadgeDefinition(
        id=BadgeId.ECO_WARRIOR,
        name="Eco Warrior",
        description="Maintained a 7-day logging streak",
        icon="⚔️",
        xp_reward=200,
    ),
    BadgeId.SOLAR_RIDER: BadgeDefinition(
        id=BadgeId.SOLAR_RIDER,
        name="Solar Rider",
        description="Logged an EV commute",
        icon="☀️",
        xp_reward=200,
    ),
    BadgeId.PLANT_POWERED: BadgeDefinition(
        id=BadgeId.PLANT_POWERED,
        name="Plant Powered",
        description="Logged a vegan diet 3 times",
        icon="🥦",
        xp_reward=200,
    ),
    BadgeId.CARBON_BUSTER: BadgeDefinition(
        id=BadgeId.CARBON_BUSTER,
        name="Carbon Buster",
        description="Reduced your footprint by 20% vs. your baseline",
        icon="💥",
        xp_reward=200,
    ),
    BadgeId.SKY_GUARDIAN: BadgeDefinition(
        id=BadgeId.SKY_GUARDIAN,
        name="Sky Guardian",
        description="Logged zero flights for a full month",
        icon="✈️",
        xp_reward=200,
    ),
    BadgeId.FIRST_STEP: BadgeDefinition(
        id=BadgeId.FIRST_STEP,
        name="First Step",
        description="Completed your first daily challenge",
        icon="🎯",
        xp_reward=200,
    ),
    BadgeId.WEEK_STREAK: BadgeDefinition(
        id=BadgeId.WEEK_STREAK,
        name="Week Streak",
        description="7-day activity logging streak",
        icon="🔥",
        xp_reward=200,
    ),
    BadgeId.MONTH_STREAK: BadgeDefinition(
        id=BadgeId.MONTH_STREAK,
        name="Month Streak",
        description="30-day activity logging streak",
        icon="🏆",
        xp_reward=200,
    ),
}


LEVEL_THRESHOLDS: list[tuple[int, str]] = [
    (0, "Carbon Curious"),
    (500, "Green Seedling"),
    (1500, "Eco Thinker"),
    (3000, "Climate Advocate"),
    (6000, "Sustainability Champion"),
    (10000, "Carbon Hero"),
    (20000, "Earth Guardian"),
]


def xp_to_level(xp: int) -> tuple[int, str, int]:
    """Return (level, level_name, xp_to_next_level)."""
    level = 0
    level_name = LEVEL_THRESHOLDS[0][1]
    for i, (threshold, name) in enumerate(LEVEL_THRESHOLDS):
        if xp >= threshold:
            level = i
            level_name = name
        else:
            break
    next_threshold = LEVEL_THRESHOLDS[level + 1][0] if level + 1 < len(LEVEL_THRESHOLDS) else None
    xp_to_next = (next_threshold - xp) if next_threshold else 0
    return level, level_name, xp_to_next
