import {
  Activity,
  Apple,
  BookOpen,
  Calculator,
  CalendarDays,
  Dumbbell,
  Flame,
  GitCompare,
  Home,
  Moon,
  Send,
  Sun,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useSmartFit } from '../context/useSmartFit';
import { handleOpenTelegramBot, TELEGRAM_BOT_URL } from '../utils/telegram';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/nutrition', label: 'Nutrition', icon: Apple },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/profile', label: 'Profile', icon: User },
];

const NAV_TOOLS = [
  { to: '/calorie-calculator', label: 'Calorie Calculator', icon: Calculator },
  { to: '/food-database', label: 'Food Database', icon: BookOpen },
  { to: '/food-comparison', label: 'Food Comparison', icon: GitCompare },
  { to: '/meal-planner', label: 'Meal Planner', icon: CalendarDays },
];

export default function Sidebar({ isOpen, onClose }) {
  const { state, stats, toggleTheme } = useSmartFit();

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="brand-logo">
                <Activity size={22} strokeWidth={2.5} />
              </div>
              <div>
                <div className="brand-title">SmartFit</div>
                <div className="brand-sub">Sport & Fitness</div>
              </div>
            </div>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={onClose}
              aria-label="Menyuni yopish"
              style={{ width: 34, height: 34 }}
            >
              <X size={18} />
            </button>
          </div>

          <nav aria-label="Asosiy navigatsiya">
            <div
              style={{
                fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em',
                color: 'var(--text-muted)', padding: '0 10px 6px',
                textTransform: 'uppercase',
              }}
            >
              Asosiy
            </div>
            <div className="nav-list" style={{ marginBottom: 16 }}>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={19} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>

            <div
              style={{
                fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em',
                color: 'var(--text-muted)', padding: '0 10px 6px',
                textTransform: 'uppercase',
              }}
            >
              Oziq-ovqat
            </div>
            <div className="nav-list">
              {NAV_TOOLS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={19} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-streak-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.84rem',
                  fontWeight: 700,
                }}
              >
                <Flame size={16} style={{ color: 'var(--accent-text)' }} />
                {state.streakDays} kunlik seriya
              </span>
              <span className="tag tag-accent">{stats.burnPercent}%</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Bugungi maqsad: {stats.totalBurnedCalories} / {state.profile.dailyBurnGoal} kkal
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${stats.burnPercent}%` }} />
            </div>
          </div>

          <a
            href={TELEGRAM_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            onClick={(e) => {
              handleOpenTelegramBot(e);
              onClose();
            }}
            style={{ width: '100%', justifyContent: 'space-between' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Send size={16} style={{ color: 'var(--info)' }} />
              Telegram Bot
            </span>
            <span className="tag tag-info">@MIR_10_bot</span>
          </a>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={toggleTheme}
            style={{ width: '100%', justifyContent: 'space-between' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {state.theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
              {state.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </span>
            <span className="tag tag-accent">Almashtirish</span>
          </button>
        </div>
      </aside>
    </>
  );
}
