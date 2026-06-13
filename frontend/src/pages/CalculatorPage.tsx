import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Zap, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store';
import { calculateEmissions } from '../services/api';
import type { CalculatorInput, FlightInput, CommuteType, DietType, FlightClass } from '../types';
import { COMMUTE_LABELS, DIET_LABELS } from '../types';

// ─── Step 1: Electricity ───────────────────────────────────────────────────
const StepElectricity: React.FC<{ value: number; onChange: (v: number) => void }> = ({ value, onChange }) => (
  <div className="space-y-6">
    <div>
      <label className="block text-sm font-semibold text-zinc-300 mb-2" htmlFor="elec-kwh">
        Monthly Electricity Usage (kWh)
      </label>
      <input
        id="elec-kwh"
        type="number"
        min={0}
        max={10000}
        step={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="input-field text-lg font-bold"
        placeholder="e.g. 300"
      />
      <p className="text-xs text-zinc-600 mt-2">Check your electricity bill — average UK household uses ~280 kWh/month.</p>
    </div>
    <div className="p-4 rounded-xl" style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)' }}>
      <div className="text-xs text-zinc-500 mb-1">Estimated daily CO₂</div>
      <div className="text-2xl font-black" style={{ color: '#8b5cf6', fontFamily: 'Space Grotesk, sans-serif' }}>
        {((value * 0.233) / 30).toFixed(2)} kg
      </div>
    </div>
  </div>
);

// ─── Step 2: Commute ───────────────────────────────────────────────────────
const StepCommute: React.FC<{
  km: number; onKm: (v: number) => void;
  type: CommuteType; onType: (v: CommuteType) => void;
}> = ({ km, onKm, type, onType }) => (
  <div className="space-y-5">
    <div>
      <label className="block text-sm font-semibold text-zinc-300 mb-2" htmlFor="commute-km">
        Daily Commute Distance (km, one-way)
      </label>
      <input
        id="commute-km"
        type="number"
        min={0}
        max={500}
        step={0.5}
        value={km}
        onChange={(e) => onKm(Number(e.target.value))}
        className="input-field"
        placeholder="e.g. 15"
      />
    </div>
    <div>
      <label className="block text-sm font-semibold text-zinc-300 mb-3">Transport Type</label>
      <div className="grid grid-cols-2 gap-2">
        {(Object.entries(COMMUTE_LABELS) as [CommuteType, string][]).map(([val, label]) => (
          <button
            key={val}
            id={`commute-type-${val}`}
            onClick={() => onType(val)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
            style={{
              background: type === val ? 'rgba(6,182,212,0.15)' : 'rgba(24,24,27,0.6)',
              border: `1px solid ${type === val ? 'rgba(6,182,212,0.4)' : 'rgba(63,63,70,0.4)'}`,
              color: type === val ? '#06b6d4' : '#a1a1aa',
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  </div>
);

// ─── Step 3: Flights ───────────────────────────────────────────────────────
const StepFlights: React.FC<{
  flights: FlightInput[];
  onFlights: (f: FlightInput[]) => void;
}> = ({ flights, onFlights }) => {
  const addFlight = () =>
    onFlights([...flights, { distance_km: 1000, flight_class: 'economy', round_trip: true }]);

  const removeFlight = (i: number) => onFlights(flights.filter((_, idx) => idx !== i));

  const updateFlight = (i: number, patch: Partial<FlightInput>) =>
    onFlights(flights.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">Add flights you've taken or plan to take this month. Leave empty if none.</p>
      {flights.map((f, i) => (
        <div key={i} className="glass-card-sm p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-300">Flight {i + 1}</span>
            <button
              id={`remove-flight-${i}`}
              onClick={() => removeFlight(i)}
              className="text-xs text-rose-400 hover:text-rose-300 transition-colors"
            >Remove</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Distance (km)</label>
              <input
                id={`flight-${i}-distance`}
                type="number"
                min={0}
                value={f.distance_km}
                onChange={(e) => updateFlight(i, { distance_km: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Class</label>
              <select
                id={`flight-${i}-class`}
                value={f.flight_class}
                onChange={(e) => updateFlight(i, { flight_class: e.target.value as FlightClass })}
                className="input-field"
                style={{ appearance: 'none' }}
              >
                <option value="economy">Economy</option>
                <option value="business">Business (2×)</option>
                <option value="first">First (4×)</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              id={`flight-${i}-roundtrip`}
              type="checkbox"
              checked={f.round_trip}
              onChange={(e) => updateFlight(i, { round_trip: e.target.checked })}
              className="w-4 h-4 accent-cyan-400"
            />
            <span className="text-sm text-zinc-400">Round trip</span>
          </label>
        </div>
      ))}
      {flights.length < 10 && (
        <button
          id="add-flight"
          onClick={addFlight}
          className="w-full py-3 rounded-xl text-sm font-semibold transition-all hover:opacity-80 border"
          style={{ border: '1px dashed rgba(63,63,70,0.5)', color: '#71717a', background: 'transparent' }}
        >
          + Add Flight
        </button>
      )}
    </div>
  );
};

// ─── Step 4: Diet ──────────────────────────────────────────────────────────
const StepDiet: React.FC<{ diet: DietType; onDiet: (v: DietType) => void }> = ({ diet, onDiet }) => {
  const DIET_CO2: Record<DietType, number> = {
    meat_heavy: 3.3, omnivore: 2.5, pescatarian: 1.9, vegetarian: 1.7, vegan: 1.1,
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-zinc-500">Diet is often the most impactful and actionable category.</p>
      {(Object.entries(DIET_LABELS) as [DietType, string][]).map(([val, label]) => {
        const co2 = DIET_CO2[val];
        const maxCo2 = 3.3;
        const pct = (co2 / maxCo2) * 100;
        return (
          <button
            key={val}
            id={`diet-${val}`}
            onClick={() => onDiet(val)}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all text-left"
            style={{
              background: diet === val ? 'rgba(16,185,129,0.12)' : 'rgba(24,24,27,0.5)',
              border: `1px solid ${diet === val ? 'rgba(16,185,129,0.35)' : 'rgba(63,63,70,0.4)'}`,
            }}
          >
            <div className="flex-1">
              <div className="text-sm font-semibold" style={{ color: diet === val ? '#10b981' : '#d4d4d8' }}>{label}</div>
              <div className="flex items-center gap-2 mt-1.5">
                <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(63,63,70,0.5)' }}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: diet === val ? '#10b981' : '#52525b' }} />
                </div>
                <span className="text-xs font-bold" style={{ color: diet === val ? '#10b981' : '#52525b' }}>
                  {co2} kg/day
                </span>
              </div>
            </div>
            {diet === val && <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />}
          </button>
        );
      })}
    </div>
  );
};

// ─── Wizard Steps Config ───────────────────────────────────────────────────
const STEPS = [
  { id: 'electricity', label: 'Electricity', icon: '⚡' },
  { id: 'commute', label: 'Commute', icon: '🚗' },
  { id: 'flights', label: 'Flights', icon: '✈️' },
  { id: 'diet', label: 'Diet', icon: '🥗' },
];

// ─── Main Calculator Page ──────────────────────────────────────────────────
const CalculatorPage: React.FC = () => {
  const [step, setStep] = useState(0);
  const [electricityKwh, setElectricityKwh] = useState(300);
  const [commuteKm, setCommuteKm] = useState(15);
  const [commuteType, setCommuteType] = useState<CommuteType>('petrol');
  const [flights, setFlights] = useState<FlightInput[]>([]);
  const [diet, setDiet] = useState<DietType>('omnivore');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { user, setLastResult, openBadgeModal } = useStore((s) => ({
    user: s.user,
    setLastResult: s.setLastResult,
    openBadgeModal: s.openBadgeModal,
  }));
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!user) return;
    setError('');
    setSubmitting(true);
    try {
      const payload: CalculatorInput = {
        user_id: user.id,
        electricity_kwh_monthly: electricityKwh,
        commute_km_daily: commuteKm,
        commute_type: commuteType,
        flights,
        diet_type: diet,
      };
      const result = await calculateEmissions(payload);
      setLastResult(result.breakdown, result.activity_log_id);

      // Show badge modal for each unlocked badge
      if (result.badges_unlocked.length > 0) {
        openBadgeModal(result.badges_unlocked[0]);
      }
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Calculation failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const canProceed = step < STEPS.length - 1;

  return (
    <div className="p-6 md:p-8 min-h-full flex flex-col items-center">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Carbon Calculator
          </h1>
          <p className="text-zinc-500 text-sm">Step {step + 1} of {STEPS.length} — Complete all steps for your full footprint.</p>
        </div>

        {/* Step Progress */}
        <div className="flex items-center gap-1 mb-8">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.id}>
              <button
                id={`step-indicator-${i}`}
                onClick={() => i <= step && setStep(i)}
                className="flex flex-col items-center gap-1 cursor-pointer group"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-base transition-all duration-300"
                  style={{
                    background: i === step
                      ? 'linear-gradient(135deg, #06b6d4, #8b5cf6)'
                      : i < step
                        ? 'rgba(16,185,129,0.2)'
                        : 'rgba(63,63,70,0.3)',
                    border: i === step
                      ? 'none'
                      : i < step
                        ? '1px solid rgba(16,185,129,0.3)'
                        : '1px solid rgba(63,63,70,0.4)',
                    boxShadow: i === step ? '0 0 16px rgba(6,182,212,0.4)' : 'none',
                  }}
                >
                  {i < step ? '✓' : s.icon}
                </div>
                <span className="text-xs font-medium hidden sm:block" style={{ color: i === step ? '#06b6d4' : i < step ? '#10b981' : '#52525b' }}>
                  {s.label}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-0.5 rounded-full mx-1" style={{ background: i < step ? 'linear-gradient(90deg, #10b981, #06b6d4)' : 'rgba(63,63,70,0.3)' }} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step Card */}
        <div className="glass-card p-6 mb-6 animate-fade-in-up">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {STEPS[step].icon} {STEPS[step].label}
          </h2>

          {step === 0 && <StepElectricity value={electricityKwh} onChange={setElectricityKwh} />}
          {step === 1 && <StepCommute km={commuteKm} onKm={setCommuteKm} type={commuteType} onType={setCommuteType} />}
          {step === 2 && <StepFlights flights={flights} onFlights={setFlights} />}
          {step === 3 && <StepDiet diet={diet} onDiet={setDiet} />}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl text-sm text-rose-300 bg-rose-500/10 border border-rose-500/20">
            {error}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            id="calc-back"
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-30 border"
            style={{ border: '1px solid rgba(63,63,70,0.5)', color: '#a1a1aa', background: 'rgba(24,24,27,0.5)' }}
          >
            <ChevronLeft size={16} /> Back
          </button>

          {canProceed ? (
            <button
              id="calc-next"
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', color: '#fff', boxShadow: '0 0 16px rgba(6,182,212,0.3)' }}
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              id="calc-submit"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', color: '#fff', boxShadow: '0 0 20px rgba(16,185,129,0.4)' }}
            >
              {submitting ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="30 70" /></svg>
                  Calculating…
                </>
              ) : (
                <><Zap size={14} /> Calculate Footprint</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalculatorPage;
