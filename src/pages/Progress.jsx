import { Award, BarChart3, Flame, Plus, Scale, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSmartFit } from '../context/useSmartFit';
import { MONTHLY_ACTIVITY, WEEKLY_ACTIVITY } from '../data/mockData';

const CATEGORY_COLORS = ['#B7F36B', '#4CC9F0', '#A78BFA', '#F5B942', '#FF6B6B'];

export default function Progress() {
  const { state, stats, logWeight } = useSmartFit();
  const [period, setPeriod] = useState('weekly');
  const [weightInput, setWeightInput] = useState(String(state.profile.weightKg));

  const chartData = useMemo(() => {
    if (period === 'weekly') {
      return WEEKLY_ACTIVITY.map((d, idx) =>
        idx === WEEKLY_ACTIVITY.length - 1
          ? {
              ...d,
              burned: stats.totalBurnedCalories,
              intake: stats.totalIntakeCalories || d.intake,
              minutes: stats.totalWorkoutMinutes,
            }
          : d
      );
    }
    return MONTHLY_ACTIVITY;
  }, [period, stats.totalBurnedCalories, stats.totalIntakeCalories, stats.totalWorkoutMinutes]);

  const categoryBreakdown = useMemo(() => {
    const counts = {};
    state.workouts.forEach((w) => {
      counts[w.category] = (counts[w.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [state.workouts]);

  const totals = useMemo(() => {
    const burned = chartData.reduce((s, i) => s + i.burned, 0);
    const minutes = chartData.reduce((s, i) => s + i.minutes, 0);
    const workouts = chartData.reduce((s, i) => s + i.workouts, 0);
    return { burned, minutes, workouts };
  }, [chartData]);

  const handleWeightSubmit = (e) => {
    e.preventDefault();
    logWeight(weightInput);
  };

  const achievements = [
    {
      id: 'a-1',
      title: '7 kunlik faol seriya',
      desc: 'Ketma-ket 7 kun mashq qilish',
      unlocked: state.streakDays >= 7,
    },
    {
      id: 'a-2',
      title: 'Suv chempioni',
      desc: 'Kunlik suv maqsadini 100% bajarish',
      unlocked: stats.waterPercent >= 100,
    },
    {
      id: 'a-3',
      title: 'Kaloriya ustasi',
      desc: 'Bir kunda kamida 500 kkal yoqish',
      unlocked: stats.totalBurnedCalories >= 500,
    },
    {
      id: 'a-4',
      title: 'Kuchli intizom',
      desc: 'Kamida 3 ta mashqni bajarilgan deb belgilash',
      unlocked: stats.completedWorkoutsCount >= 3,
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Progress va Statistika</h1>
          <p className="page-subtitle">
            Haftalik va oylik faollik, vazn dinamikasi hamda shaxsiy yutuqlar tahlili.
          </p>
        </div>

        <div className="pill-group">
          <button
            type="button"
            className={`pill-btn ${period === 'weekly' ? 'active' : ''}`}
            onClick={() => setPeriod('weekly')}
          >
            Haftalik
          </button>
          <button
            type="button"
            className={`pill-btn ${period === 'monthly' ? 'active' : ''}`}
            onClick={() => setPeriod('monthly')}
          >
            Oylik
          </button>
        </div>
      </div>

      {/* Period summary */}
      <div className="three-col-grid" style={{ marginBottom: 22 }}>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
            {period === 'weekly' ? 'Haftalik yoqilgan kaloriya' : 'Oylik yoqilgan kaloriya'}
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: 6, color: 'var(--accent-text)' }}>
            {totals.burned.toLocaleString()} kkal
          </div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
            Umumiy mashg‘ulot vaqti
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: 6 }}>
            {totals.minutes} daqiqa
          </div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
            Jami sessiyalar soni
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: 6 }}>
            {totals.workouts} ta mashg‘ulot
          </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Flame size={18} style={{ color: 'var(--accent-text)' }} />
              Yoqilgan va iste’mol qilingan kaloriya
            </h3>
            <span className="tag tag-accent">{period === 'weekly' ? '7 kun' : '4 hafta'}</span>
          </div>

          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="burnFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B7F36B" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#B7F36B" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="intakeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4CC9F0" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#4CC9F0" stopOpacity={0.02} />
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
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="intake"
                  name="Iste'mol (kkal)"
                  stroke="#4CC9F0"
                  strokeWidth={2.5}
                  fill="url(#intakeFill)"
                />
                <Area
                  type="monotone"
                  dataKey="burned"
                  name="Yoqilgan (kkal)"
                  stroke="#B7F36B"
                  strokeWidth={3}
                  fill="url(#burnFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <BarChart3 size={18} style={{ color: 'var(--accent-text)' }} />
              Mashg‘ulot davomiyligi (daqiqa)
            </h3>
            <span className="tag tag-info">{period === 'weekly' ? 'Kunlik' : 'Haftalik'}</span>
          </div>

          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 12,
                  }}
                />
                <Bar dataKey="minutes" name="Daqiqa" fill="#B7F36B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Weight History & Category Breakdown */}
      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Scale size={18} style={{ color: 'var(--accent-text)' }} />
              Vazn dinamikasi (kg)
            </h3>
            <span className="tag tag-accent">
              Maqsad: {state.profile.targetWeightKg} kg
            </span>
          </div>

          <form
            onSubmit={handleWeightSubmit}
            style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}
          >
            <input
              type="number"
              step="0.1"
              min="35"
              max="250"
              className="input"
              style={{ flex: '1 1 160px' }}
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="Bugungi vazn (kg)"
            />
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Vaznni saqlash
            </button>
          </form>

          <div style={{ width: '100%', height: 230 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={state.weightHistory} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  domain={['dataMin - 1', 'dataMax + 1']}
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  name="Vazn (kg)"
                  stroke="#B7F36B"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#B7F36B' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <TrendingUp size={18} style={{ color: 'var(--accent-text)' }} />
              Mashq turlari taqsimoti
            </h3>
            <span className="tag tag-purple">{state.workouts.length} ta mashq</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {categoryBreakdown.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {categoryBreakdown.map((item, idx) => (
                <div key={item.name} className="workout-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                      }}
                    />
                    {item.name}
                  </span>
                  <strong>{item.value} ta</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Award size={18} style={{ color: 'var(--accent-text)' }} />
            Yutuqlar va Nishonlar
          </h3>
          <span className="tag tag-accent">
            {achievements.filter((a) => a.unlocked).length} / {achievements.length} ochilgan
          </span>
        </div>

        <div className="kpi-grid" style={{ marginBottom: 0 }}>
          {achievements.map((ach) => (
            <div
              key={ach.id}
              style={{
                padding: 16,
                borderRadius: 16,
                background: ach.unlocked ? 'var(--accent-dim)' : 'var(--bg-surface-2)',
                border: `1px solid ${ach.unlocked ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                opacity: ach.unlocked ? 1 : 0.72,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <Award
                  size={22}
                  style={{ color: ach.unlocked ? 'var(--accent-text)' : 'var(--text-muted)' }}
                />
                <span className={`tag ${ach.unlocked ? 'tag-accent' : 'tag-info'}`}>
                  {ach.unlocked ? 'Ochilgan' : 'Jarayonda'}
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{ach.title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {ach.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
