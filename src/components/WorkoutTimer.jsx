import { Check, Pause, Play, Plus, RotateCcw, Timer } from 'lucide-react';
import { useSmartFit } from '../context/useSmartFit';

const PRESETS = [
  { label: '15 daq HIIT', minutes: 15 },
  { label: '30 daq Kuch', minutes: 30 },
  { label: '45 daq Kardio', minutes: 45 },
];

export default function WorkoutTimer() {
  const {
    timer,
    toggleTimerRunning,
    resetTimer,
    startTimerWithPreset,
    adjustTimerSeconds,
    logTimerSessionNow,
  } = useSmartFit();

  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const progress =
    timer.totalSeconds > 0 ? Math.max(0, Math.min(1, timer.secondsLeft / timer.totalSeconds)) : 0;
  const strokeDashoffset = circumference * (1 - progress);

  const mins = Math.floor(timer.secondsLeft / 60);
  const secs = timer.secondsLeft % 60;

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          <Timer size={18} style={{ color: 'var(--accent-text)' }} />
          Mashg‘ulot taymeri
        </h3>
        <span className="tag tag-accent">{timer.label}</span>
      </div>

      <div className="timer-ring-wrap">
        <div className="timer-ring">
          <svg width="176" height="176" viewBox="0 0 176 176">
            <circle
              cx="88"
              cy="88"
              r={radius}
              fill="none"
              stroke="var(--bg-surface-2)"
              strokeWidth="10"
            />
            <circle
              cx="88"
              cy="88"
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 0.5s linear' }}
            />
          </svg>
          <div className="timer-center">
            <div className="timer-digits">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <div className="timer-caption">
              {timer.isRunning ? 'Faol mashg‘ulot' : 'Tayyor holat'}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 14,
        }}
      >
        <button type="button" className="btn btn-primary" onClick={toggleTimerRunning}>
          {timer.isRunning ? <Pause size={16} /> : <Play size={16} />}
          {timer.isRunning ? 'Pauza' : 'Boshlash'}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => adjustTimerSeconds(60)}
          title="1 daqiqa qo'shish"
        >
          <Plus size={15} /> 1 daq
        </button>

        <button type="button" className="btn btn-secondary" onClick={resetTimer} title="Qayta tiklash">
          <RotateCcw size={15} />
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={logTimerSessionNow}
          title="Mashg'ulotni yakunlab statistikaga qo'shish"
        >
          <Check size={15} /> Yakunlash
        </button>
      </div>

      <div className="pill-group" style={{ justifyContent: 'center' }}>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`pill-btn ${timer.label === p.label ? 'active' : ''}`}
            onClick={() => startTimerWithPreset(p.minutes, p.label, false)}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
