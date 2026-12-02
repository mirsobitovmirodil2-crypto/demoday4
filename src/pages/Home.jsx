import {
  ArrowRight,
  Check,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Play,
  Plus,
  Send,
  Sparkles,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import WaterTracker from '../components/WaterTracker';
import WorkoutTimer from '../components/WorkoutTimer';
import { useSmartFit } from '../context/useSmartFit';
import { WEEKLY_ACTIVITY } from '../data/mockData';
import { handleOpenTelegramBot, TELEGRAM_BOT_URL } from '../utils/telegram';

export default function Home() {
  const {
    state,
    stats,
    toggleWorkoutComplete,
    addWorkout,
    startTimerWithPreset,
  } = useSmartFit();
  const navigate = useNavigate();

  const [quickTitle, setQuickTitle] = useState('');
  const [quickMins, setQuickMins] = useState('20');
  const [quickKcal, setQuickKcal] = useState('180');

  const firstName = state.profile.name.split(' ')[0] || 'Sportchi';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addWorkout({
      title: quickTitle,
      category: 'Kuch',
      duration: Number(quickMins) || 20,
      calories: Number(quickKcal) || 180,
      difficulty: "O'rta",
    });
    setQuickTitle('');
  };

  const todayFormatted = new Intl.DateTimeFormat('uz-UZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const workoutMinPercent = Math.min(
    100,
    Math.round((stats.totalWorkoutMinutes / Math.max(1, state.profile.dailyWorkoutMinGoal)) * 100)
  );

  // Merge today's live burned calories into the last day of the weekly chart
  const liveWeeklyChart = WEEKLY_ACTIVITY.map((item, idx) =>
    idx === WEEKLY_ACTIVITY.length - 1
      ? { ...item, burned: stats.totalBurnedCalories, minutes: stats.totalWorkoutMinutes }
      : item
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="tag tag-accent" style={{ marginBottom: 10 }}>
            <Sparkles size={13} /> {todayFormatted}
          </span>
          <h1 className="page-title">Salom, {firstName}!</h1>
          <p className="page-subtitle">
            Bugungi natijalaringiz va kunlik mashg‘ulot rejangiz bir joyda.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a
            href={TELEGRAM_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            onClick={handleOpenTelegramBot}
          >
            <Send size={16} style={{ color: 'var(--info)' }} /> Telegram botga o‘tish
          </a>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/nutrition')}
          >
            Kaloriya kalkulyatori
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => startTimerWithPreset(25, 'Tezkor HIIT sessiya', true)}
          >
            <Play size={16} /> Mashg‘ulot boshlash
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon" style={{ background: 'var(--accent-dim)', color: 'var(--accent-text)' }}>
              <Flame size={21} />
            </div>
            <span className="tag tag-accent">{stats.burnPercent}% maqsad</span>
          </div>
          <div className="kpi-value">{stats.totalBurnedCalories} kkal</div>
          <div className="kpi-label">Bugun yoqilgan kaloriya</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${stats.burnPercent}%` }} />
          </div>
          <div className="kpi-meta">
            <span>Maqsad: {state.profile.dailyBurnGoal} kkal</span>
            <span>Faol</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon" style={{ background: 'var(--purple-dim)', color: 'var(--purple)' }}>
              <Clock size={21} />
            </div>
            <span className="tag tag-purple">{workoutMinPercent}%</span>
          </div>
          <div className="kpi-value">{stats.totalWorkoutMinutes} daq</div>
          <div className="kpi-label">Mashg‘ulot davomiyligi</div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${workoutMinPercent}%`,
                background: 'linear-gradient(90deg, #8b5cf6, #a78bfa)',
              }}
            />
          </div>
          <div className="kpi-meta">
            <span>Kunlik reja: {state.profile.dailyWorkoutMinGoal} daq</span>
            <span>{state.streakDays} kun seriya</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon" style={{ background: 'var(--warning-dim)', color: 'var(--warning)' }}>
              <Dumbbell size={21} />
            </div>
            <span className="tag tag-warning">
              {stats.completedWorkoutsCount}/{stats.totalWorkoutsCount}
            </span>
          </div>
          <div className="kpi-value">{stats.completedWorkoutsCount} ta</div>
          <div className="kpi-label">Bajarilgan mashqlar</div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${Math.round(
                  (stats.completedWorkoutsCount / Math.max(1, stats.totalWorkoutsCount)) * 100
                )}%`,
                background: 'linear-gradient(90deg, #f59e0b, #f5b942)',
              }}
            />
          </div>
          <div className="kpi-meta">
            <span>Iste’mol: {stats.totalIntakeCalories} kkal</span>
            <span>+{stats.totalProtein}g oqsil</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon" style={{ background: 'var(--info-dim)', color: 'var(--info)' }}>
              <Droplets size={21} />
            </div>
            <span className="tag tag-info">{stats.waterPercent}%</span>
          </div>
          <div className="kpi-value">{(state.waterMl / 1000).toFixed(2)} L</div>
          <div className="kpi-label">Kunlik suv balansi</div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${stats.waterPercent}%`,
                background: 'linear-gradient(90deg, #0ea5e9, #4cc9f0)',
              }}
            />
          </div>
          <div className="kpi-meta">
            <span>Maqsad: {(state.profile.dailyWaterGoalMl / 1000).toFixed(1)} L</span>
            <span>{state.waterMl} ml</span>
          </div>
        </div>
      </div>

      {/* Main Chart + Timer */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <Target size={18} style={{ color: 'var(--accent-text)' }} />
                Haftalik yoqilgan kaloriyalar
              </h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Bugungi mashg‘ulotlar grafikda avtomatik yangilanadi
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/progress')}
            >
              Batafsil <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={liveWeeklyChart} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="neonBurnGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B7F36B" stopOpacity={0.48} />
                    <stop offset="95%" stopColor="#B7F36B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 12,
                    color: 'var(--text-primary)',
                  }}
                  formatter={(value, name) => [
                    name === 'burned' ? `${value} kkal` : `${value} daq`,
                    name === 'burned' ? 'Yoqilgan kaloriya' : 'Vaqt',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="burned"
                  stroke="#B7F36B"
                  strokeWidth={3}
                  fill="url(#neonBurnGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <WorkoutTimer />
      </div>

      {/* Today's Workouts + Water Tracker */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Dumbbell size={18} style={{ color: 'var(--accent-text)' }} />
              Bugungi mashg‘ulotlar rejasi
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('/workouts')}
            >
              Katalogga o‘tish <ArrowRight size={14} />
            </button>
          </div>

          <form
            onSubmit={handleQuickAdd}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 16,
            }}
          >
            <input
              type="text"
              className="input"
              placeholder="Tezkor mashq nomi (masalan: 50 ta push-up)..."
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              style={{ flex: '2 1 200px' }}
            />
            <input
              type="number"
              className="input"
              min="5"
              max="180"
              value={quickMins}
              onChange={(e) => setQuickMins(e.target.value)}
              title="Daqiqa"
              style={{ width: 84 }}
            />
            <input
              type="number"
              className="input"
              min="20"
              max="1500"
              value={quickKcal}
              onChange={(e) => setQuickKcal(e.target.value)}
              title="Kaloriya"
              style={{ width: 92 }}
            />
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Qo‘shish
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.todayPlanWorkouts.slice(0, 6).map((workout) => (
              <div
                key={workout.id}
                className={`workout-row ${workout.completed ? 'done' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <button
                    type="button"
                    className={`check-circle ${workout.completed ? 'checked' : ''}`}
                    onClick={() => toggleWorkoutComplete(workout.id)}
                    aria-label={`${workout.title} bajarildi deb belgilash`}
                  >
                    {workout.completed && <Check size={14} strokeWidth={3} />}
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        textDecoration: workout.completed ? 'line-through' : 'none',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {workout.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {workout.category} · {workout.duration} daq · {workout.calories} kkal
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => startTimerWithPreset(workout.duration, workout.title, true)}
                  >
                    <Play size={13} /> Taymer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <WaterTracker />
      </div>
    </div>
  );
}
