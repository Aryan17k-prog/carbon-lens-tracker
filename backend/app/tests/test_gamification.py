"""
Unit tests for the gamification XP / level / badge logic.
"""
from __future__ import annotations

import pytest
from app.models.gamification import (
    BadgeId,
    xp_to_level,
    BADGE_DEFINITIONS,
    LEVEL_THRESHOLDS,
)
from app.services.gamification_service import _calculate_streak


class TestXpToLevel:
    def test_zero_xp_is_level_0(self) -> None:
        level, name, _ = xp_to_level(0)
        assert level == 0
        assert name == "Carbon Curious"

    def test_500_xp_is_level_1(self) -> None:
        level, name, _ = xp_to_level(500)
        assert level == 1
        assert name == "Green Seedling"

    def test_xp_to_next_decreases_as_xp_increases(self) -> None:
        _, _, to_next_low = xp_to_level(500)
        _, _, to_next_high = xp_to_level(1000)
        assert to_next_high < to_next_low

    def test_max_level_zero_to_next(self) -> None:
        _, _, to_next = xp_to_level(100_000)
        assert to_next == 0

    def test_all_levels_have_names(self) -> None:
        for threshold, name in LEVEL_THRESHOLDS:
            level, level_name, _ = xp_to_level(threshold)
            assert level_name == name


class TestBadgeDefinitions:
    def test_all_badges_have_icons(self) -> None:
        for badge_id, badge in BADGE_DEFINITIONS.items():
            assert badge.icon, f"Badge {badge_id} missing icon"

    def test_all_badges_have_xp_reward(self) -> None:
        for badge_id, badge in BADGE_DEFINITIONS.items():
            assert badge.xp_reward > 0, f"Badge {badge_id} should have XP reward"

    def test_badge_count(self) -> None:
        assert len(BADGE_DEFINITIONS) == len(BadgeId)


class TestStreakCalculation:
    def test_empty_logs_returns_zero(self) -> None:
        assert _calculate_streak([]) == 0

    def test_single_today_log_returns_one(self) -> None:
        from datetime import date, datetime, timezone
        today = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S+00:00")
        logs = [{"logged_at": today}]
        assert _calculate_streak(logs) == 1

    def test_malformed_dates_are_skipped(self) -> None:
        logs = [{"logged_at": "not-a-date"}, {"logged_at": None}]
        # Should not raise, just return 0
        result = _calculate_streak(logs)
        assert result == 0
