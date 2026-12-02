import { Bell, CheckCheck, Menu, Moon, Search, Send, Sun, Timer } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSmartFit } from '../context/useSmartFit';
import { handleOpenTelegramBot, TELEGRAM_BOT_URL } from '../utils/telegram';

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function TopBar({ onOpenMenu }) {
  const {
    state,
    stats,
    timer,
    globalSearch,
    setGlobalSearch,
    toggleTheme,
    markAllNotificationsRead,
  } = useSmartFit();
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const initials = state.profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigate('/workouts');
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Menyuni ochish"
        >
          <Menu size={20} />
        </button>

        <form className="search-box" onSubmit={handleSearchSubmit}>
          <Search size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Mashq qidirish (masalan: HIIT, Kuch, Yoga)..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </form>
      </div>

      <div className="topbar-actions">
        <a
          href={TELEGRAM_BOT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="tg-bot-pill"
          onClick={handleOpenTelegramBot}
          title="Telegram botga o‘tish (@MIR_10_bot)"
        >
          <Send size={14} />
          <span>Botga o‘tish</span>
        </a>

        <button
          type="button"
          className="timer-pill"
          onClick={() => navigate('/')}
          title="Mashg'ulot taymerini ko'rish"
        >
          {timer.isRunning ? <span className="timer-dot" /> : <Timer size={15} />}
          <span>{formatClock(timer.secondsLeft)}</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title={state.theme === 'dark' ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
          aria-label="Tema almashtirish"
        >
          {state.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Bildirishnomalar"
          >
            <Bell size={18} />
            {stats.unreadNotifications > 0 && (
              <span className="badge-count">{stats.unreadNotifications}</span>
            )}
          </button>

          {notifOpen && (
            <div className="popover-menu">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <strong style={{ fontSize: '0.92rem' }}>Bildirishnomalar</strong>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={markAllNotificationsRead}
                  style={{ padding: '4px 8px' }}
                >
                  <CheckCheck size={14} /> O‘qildi
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {state.notifications.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: n.read ? 'var(--bg-surface-2)' : 'var(--accent-dim)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontSize: '0.82rem',
                        fontWeight: 700,
                      }}
                    >
                      <span>{n.title}</span>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{n.time}</span>
                    </div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        marginTop: 4,
                      }}
                    >
                      {n.message}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <Link to="/profile" className="profile-chip">
          <div className="avatar-circle">{initials || 'SF'}</div>
          <div className="profile-chip-name" style={{ lineHeight: 1.15 }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{state.profile.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Pro A’zo</div>
          </div>
        </Link>
      </div>
    </header>
  );
}
