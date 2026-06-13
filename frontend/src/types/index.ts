// Shared TypeScript types for the Carbon Footprint Platform

export type IntensityLevel = 'low' | 'medium' | 'high';

export type CommuteType = 'petrol' | 'diesel' | 'hybrid' | 'ev' | 'public' | 'cycling' | 'walking';

export type DietType = 'meat_heavy' | 'omnivore' | 'pescatarian' | 'vegetarian' | 'vegan';

export type FlightClass = 'economy' | 'business' | 'first';

export interface FlightInput {
  distance_km: number;
  flight_class: FlightClass;
  round_trip: boolean;
}

export interface CalculatorInput {
  user_id: string;
  electricity_kwh_monthly: number;
  commute_km_daily: number;
  commute_type: CommuteType;
  flights: FlightInput[];
  diet_type: DietType;
}

export interface EmissionBreakdown {
  electricity_kg: number;
  commute_kg: number;
  flights_kg: number;
  diet_kg: number;
  total_daily_kg: number;
  total_monthly_kg: number;
  annual_kg: number;
  intensity_level: IntensityLevel;
}

export interface CalculatorOutput {
  breakdown: EmissionBreakdown;
  activity_log_id: string;
  xp_earned: number;
  badges_unlocked: string[];
  ai_insight_pending: boolean;
}

export type BadgeId =
  | 'green_sprout'
  | 'eco_warrior'
  | 'solar_rider'
  | 'plant_powered'
  | 'carbon_buster'
  | 'sky_guardian'
  | 'first_step'
  | 'week_streak'
  | 'month_streak';

export interface DailyChallenge {
  id: string;
  challenge_type: string;
  title: string;
  description: string;
  xp_reward: number;
  completed: boolean;
}

export interface GamificationStatus {
  user_id: string;
  total_xp: number;
  level: number;
  level_name: string;
  xp_to_next_level: number;
  current_streak: number;
  badges_earned: BadgeId[];
  active_challenges: DailyChallenge[];
  logs_this_week: number;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  logged_at: string;
  electricity_kwh: number;
  commute_km: number;
  commute_type: CommuteType;
  flights_km: number;
  diet_type: DietType;
  total_co2_kg: number;
  xp_earned: number;
  ai_insight?: string;
}

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  description: string;
  icon: string;
  xp_reward: number;
}

export const BADGE_DEFINITIONS: Record<BadgeId, BadgeDefinition> = {
  green_sprout: { id: 'green_sprout', name: 'Green Sprout', description: 'Logged your first carbon footprint', icon: '🌱', xp_reward: 200 },
  eco_warrior: { id: 'eco_warrior', name: 'Eco Warrior', description: 'Maintained a 7-day logging streak', icon: '⚔️', xp_reward: 200 },
  solar_rider: { id: 'solar_rider', name: 'Solar Rider', description: 'Logged an EV commute', icon: '☀️', xp_reward: 200 },
  plant_powered: { id: 'plant_powered', name: 'Plant Powered', description: 'Logged a vegan diet 3 times', icon: '🥦', xp_reward: 200 },
  carbon_buster: { id: 'carbon_buster', name: 'Carbon Buster', description: 'Reduced your footprint by 20%', icon: '💥', xp_reward: 200 },
  sky_guardian: { id: 'sky_guardian', name: 'Sky Guardian', description: 'Logged zero flights for a month', icon: '✈️', xp_reward: 200 },
  first_step: { id: 'first_step', name: 'First Step', description: 'Completed your first daily challenge', icon: '🎯', xp_reward: 200 },
  week_streak: { id: 'week_streak', name: 'Week Streak', description: '7-day activity logging streak', icon: '🔥', xp_reward: 200 },
  month_streak: { id: 'month_streak', name: 'Month Streak', description: '30-day activity logging streak', icon: '🏆', xp_reward: 200 },
};

export const COMMUTE_LABELS: Record<CommuteType, string> = {
  petrol: '⛽ Petrol Car',
  diesel: '🚗 Diesel Car',
  hybrid: '🔋 Hybrid Car',
  ev: '⚡ Electric Vehicle',
  public: '🚌 Public Transit',
  cycling: '🚲 Cycling',
  walking: '🚶 Walking',
};

export const DIET_LABELS: Record<DietType, string> = {
  meat_heavy: '🥩 Meat Heavy',
  omnivore: '🍽️ Omnivore',
  pescatarian: '🐟 Pescatarian',
  vegetarian: '🥗 Vegetarian',
  vegan: '🌿 Vegan',
};

export const INTENSITY_CONFIG: Record<IntensityLevel, { color: string; glow: string; label: string; bg: string }> = {
  low: { color: '#10b981', glow: 'glow-emerald', label: 'Low Impact', bg: 'rgba(16,185,129,0.1)' },
  medium: { color: '#f59e0b', glow: 'glow-amber', label: 'Moderate Impact', bg: 'rgba(245,158,11,0.1)' },
  high: { color: '#f43f5e', glow: 'glow-rose', label: 'High Impact', bg: 'rgba(244,63,94,0.1)' },
};
