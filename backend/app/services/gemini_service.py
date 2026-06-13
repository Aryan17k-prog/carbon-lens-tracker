from __future__ import annotations

import asyncio
import logging
from typing import Any

from app.core.config import settings
from app.models.calculator import EmissionBreakdown

logger = logging.getLogger(__name__)

_INSIGHT_PROMPT_TEMPLATE = """
You are an expert environmental scientist and personal eco-coach.
Analyze the following carbon footprint data for a user and provide
highly personalized, actionable, and encouraging reduction strategies.

Carbon Footprint Breakdown (daily kg CO₂):
- Electricity: {electricity_kg} kg
- Commute ({commute_type}): {commute_kg} kg
- Flights (amortised): {flights_kg} kg
- Diet ({diet_type}): {diet_kg} kg
- TOTAL DAILY: {total_daily_kg} kg CO₂
- Annual: {annual_kg} kg CO₂
- Intensity Level: {intensity_level}

Please provide:
1. A brief, empathetic assessment of this footprint (2-3 sentences).
2. 3 specific, high-impact action items ranked by carbon savings potential.
3. One inspiring fact or comparison (e.g., "your annual footprint = X transatlantic flights").
4. A motivational closing statement.

Format your response as clean, human-readable text without markdown headers.
Keep it under 300 words and make every suggestion feel achievable.
"""


async def generate_ai_insights(
    breakdown: EmissionBreakdown,
    commute_type: str,
    diet_type: str,
) -> str:
    """
    Generate personalized eco-concierge insights using Google Gemini.
    Falls back to a deterministic template if the API is unavailable.
    """
    if not settings.gemini_api_key:
        logger.warning("GEMINI_API_KEY not set — using deterministic fallback insight.")
        return _deterministic_insight(breakdown)

    try:
        import google.generativeai as genai  # type: ignore[import]

        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        prompt = _INSIGHT_PROMPT_TEMPLATE.format(
            electricity_kg=breakdown.electricity_kg,
            commute_type=commute_type,
            commute_kg=breakdown.commute_kg,
            flights_kg=breakdown.flights_kg,
            diet_type=diet_type,
            diet_kg=breakdown.diet_kg,
            total_daily_kg=breakdown.total_daily_kg,
            annual_kg=breakdown.annual_kg,
            intensity_level=breakdown.intensity_level,
        )

        # Run Gemini call in thread pool (google-generativeai is sync)
        loop = asyncio.get_event_loop()
        response = await loop.run_in_executor(
            None, lambda: model.generate_content(prompt)
        )
        return response.text.strip()

    except Exception as exc:
        logger.error("Gemini insight generation failed: %s — using fallback.", exc)
        return _deterministic_insight(breakdown)


def _deterministic_insight(breakdown: EmissionBreakdown) -> str:
    """Local deterministic insight generator — no external dependencies."""
    level_messages = {
        "low": "Your carbon footprint is below the global average — great work!",
        "medium": "Your footprint is moderate. Small changes can make a big difference.",
        "high": "Your footprint is above average. Let's work on some key reductions.",
    }
    tips: list[str] = []

    if breakdown.electricity_kg > 2.0:
        tips.append(
            "💡 Switch to a renewable energy tariff or add solar panels — "
            f"electricity accounts for {breakdown.electricity_kg:.1f} kg CO₂/day for you."
        )
    if breakdown.commute_kg > 2.0:
        tips.append(
            "🚲 Consider cycling, walking, or switching to an EV for your commute — "
            f"transport is adding {breakdown.commute_kg:.1f} kg CO₂/day."
        )
    if breakdown.flights_kg > 1.0:
        tips.append(
            "✈️ Reduce or offset flights — even one fewer short-haul flight saves ~255 kg CO₂."
        )
    if breakdown.diet_kg > 2.5:
        tips.append(
            "🥦 Shifting towards a plant-based diet one day/week can save up to "
            "~300 kg CO₂/year."
        )

    if not tips:
        tips.append("🌍 You're already making excellent choices. Keep inspiring others!")

    assessment = level_messages.get(breakdown.intensity_level, "")
    action_list = "\n".join(f"• {t}" for t in tips[:3])
    comparison = (
        f"Your annual footprint of {breakdown.annual_kg:.0f} kg CO₂ equals "
        f"approximately {breakdown.annual_kg / 255:.1f} short-haul flights."
    )

    return f"{assessment}\n\nTop actions for you:\n{action_list}\n\n{comparison}"
