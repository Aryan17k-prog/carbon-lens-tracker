-- ============================================================
-- Carbon Footprint Platform — Supabase Database Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Activity Logs ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  logged_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  electricity_kwh DECIMAL(10, 3),
  commute_km      DECIMAL(10, 3),
  commute_type    TEXT        CHECK (commute_type IN ('petrol','diesel','hybrid','ev','public','cycling','walking')),
  flights_km      DECIMAL(10, 3) DEFAULT 0,
  diet_type       TEXT        CHECK (diet_type IN ('meat_heavy','omnivore','pescatarian','vegetarian','vegan')),
  total_co2_kg    DECIMAL(10, 4) NOT NULL,
  xp_earned       INTEGER     NOT NULL DEFAULT 0,
  ai_insight      TEXT
);

-- Index for fast user history queries
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs (user_id, logged_at DESC);

-- Row Level Security
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own activity logs"
  ON activity_logs FOR ALL
  USING (auth.uid() = user_id);

-- ─── User Badges ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_badges (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id   TEXT        NOT NULL CHECK (badge_id IN (
               'green_sprout','eco_warrior','solar_rider','plant_powered',
               'carbon_buster','sky_guardian','first_step','week_streak','month_streak'
             )),
  earned_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, badge_id)
);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own badges"
  ON user_badges FOR SELECT
  USING (auth.uid() = user_id);

-- Service role can insert badges
CREATE POLICY "Service role can insert badges"
  ON user_badges FOR INSERT
  WITH CHECK (true);

-- ─── Daily Challenges ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_challenges (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_date  DATE        NOT NULL DEFAULT CURRENT_DATE,
  challenge_type  TEXT        NOT NULL,
  title           TEXT        NOT NULL,
  description     TEXT,
  completed       BOOLEAN     NOT NULL DEFAULT FALSE,
  xp_reward       INTEGER     NOT NULL DEFAULT 100,
  completed_at    TIMESTAMPTZ,
  UNIQUE (user_id, challenge_date, challenge_type)
);

ALTER TABLE daily_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own challenges"
  ON daily_challenges FOR ALL
  USING (auth.uid() = user_id);
