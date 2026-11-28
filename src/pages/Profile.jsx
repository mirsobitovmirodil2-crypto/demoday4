import {
  Bell,
  Download,
  Moon,
  RotateCcw,
  Save,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSmartFit } from '../context/useSmartFit';

export default function Profile() {
  const {
    state,
    stats,
    toggleTheme,
    updateProfile,
    resetAllDemoData,
    showToast,
  } = useSmartFit();

  const [form, setForm] = useState({
    name: state.profile.name,
    email: state.profile.email,
    age: String(state.profile.age),
    gender: state.profile.gender,
    heightCm: String(state.profile.heightCm),
    weightKg: String(state.profile.weightKg),
    targetWeightKg: String(state.profile.targetWeightKg),
    dailyCalorieGoal: String(state.profile.dailyCalorieGoal),
    dailyBurnGoal: String(state.profile.dailyBurnGoal),
    dailyWaterGoalMl: String(state.profile.dailyWaterGoalMl),
    dailyWorkoutMinGoal: String(state.profile.dailyWorkoutMinGoal),
  });

  const bmi = useMemo(() => {
    const h = (Number(form.heightCm) || 175) / 100;
    const w = Number(form.weightKg) || 70;
    return (w / (h * h)).toFixed(1);
  }, [form.heightCm, form.weightKg]);

  const bmiLabel = useMemo(() => {
    const val = Number(bmi);
    if (val < 18.5) return 'Kam vazn';
    if (val < 25) return 'Normal vazn';
    if (val < 30) return 'Ortiqcha vazn';
    return 'Yuqori daraja';
  }, [bmi]);

  const initials = form.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({
      name: form.name.trim() || state.profile.name,
      email: form.email.trim() || state.profile.email,
      age: Number(form.age) || 26,
      gender: form.gender,
      heightCm: Number(form.heightCm) || 178,
      weightKg: Number(form.weightKg) || 76,
      targetWeightKg: Number(form.targetWeightKg) || 73,
      dailyCalorieGoal: Number(form.dailyCalorieGoal) || 2350,
      dailyBurnGoal: Number(form.dailyBurnGoal) || 600,
      dailyWaterGoalMl: Number(form.dailyWaterGoalMl) || 2500,
      dailyWorkoutMinGoal: Number(form.dailyWorkoutMinGoal) || 45,
    });
  };

  const toggleNotifSetting = (key) => {
    updateProfile({
      notifications: {
        ...state.profile.notifications,
        [key]: !state.profile.notifications[key],
      },
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smartfit-data.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Ma’lumotlar JSON fayl sifatida yuklab olindi');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profil va Sozlamalar</h1>
          <p className="page-subtitle">
            Shaxsiy ko‘rsatkichlar, kunlik maqsadlar va ilova interfeysini boshqaring.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleExportJson}>
          <Download size={16} /> Ma’lumotlarni eksport qilish
        </button>
      </div>

      {/* User Overview Card */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div className="avatar-circle avatar-lg">{initials || 'SF'}</div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: '1.35rem' }}>{state.profile.name}</h2>
                <span className="tag tag-accent">
                  <ShieldCheck size={13} /> Pro Sportchi
                </span>
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                {state.profile.email}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                <span className="tag tag-info">BMI: {bmi} ({bmiLabel})</span>
                <span className="tag tag-warning">{state.streakDays} kunlik seriya</span>
                <span className="tag tag-purple">{stats.completedWorkoutsCount} mashq bajarilgan</span>
              </div>
            </div>
          </div>

          <button type="button" className="btn btn-secondary" onClick={toggleTheme}>
            {state.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {state.theme === 'dark' ? 'Yorug‘ rejim (Light)' : 'Tungi rejim (Dark)'}
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Editable Profile Form */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <User size={18} style={{ color: 'var(--accent-text)' }} />
              Shaxsiy ma’lumotlar va kunlik maqsadlar
            </h3>
          </div>

          <form onSubmit={handleSave} className="form-grid">
            <div className="form-field">
              <label className="form-label">To‘liq ism</label>
              <input
                type="text"
                className="input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Email manzil</label>
              <input
                type="email"
                className="input"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Yosh</label>
              <input
                type="number"
                className="input"
                min="12"
                max="100"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Jins</label>
              <select
                className="select"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="male">Erkak</option>
                <option value="female">Ayol</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Bo‘y (sm)</label>
              <input
                type="number"
                className="input"
                value={form.heightCm}
                onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Joriy vazn (kg)</label>
              <input
                type="number"
                step="0.1"
                className="input"
                value={form.weightKg}
                onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Maqsad vazn (kg)</label>
              <input
                type="number"
                step="0.1"
                className="input"
                value={form.targetWeightKg}
                onChange={(e) => setForm({ ...form, targetWeightKg: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Kunlik kaloriya maqsadi (kkal)</label>
              <input
                type="number"
                className="input"
                value={form.dailyCalorieGoal}
                onChange={(e) => setForm({ ...form, dailyCalorieGoal: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Kunlik yoqish maqsadi (kkal)</label>
              <input
                type="number"
                className="input"
                value={form.dailyBurnGoal}
                onChange={(e) => setForm({ ...form, dailyBurnGoal: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Kunlik suv maqsadi (ml)</label>
              <input
                type="number"
                step="100"
                className="input"
                value={form.dailyWaterGoalMl}
                onChange={(e) => setForm({ ...form, dailyWaterGoalMl: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <label className="form-label">Kunlik mashg‘ulot maqsadi (daqiqa)</label>
              <input
                type="number"
                className="input"
                value={form.dailyWorkoutMinGoal}
                onChange={(e) => setForm({ ...form, dailyWorkoutMinGoal: e.target.value })}
              />
            </div>

            <div className="form-field full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                <Save size={16} /> O‘zgarishlarni saqlash
              </button>
            </div>
          </form>
        </div>

        {/* App Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <Bell size={18} style={{ color: 'var(--accent-text)' }} />
                Ilova sozlamalari
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="workout-row">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Dark / Light Mode</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Hozirgi tema: {state.theme === 'dark' ? 'Tungi (#101713)' : 'Yorug‘'}
                  </div>
                </div>
                <button
                  type="button"
                  className={`switch ${state.theme === 'dark' ? 'on' : ''}`}
                  onClick={toggleTheme}
                  aria-label="Tema almashtirish"
                >
                  <span className="switch-thumb" />
                </button>
              </div>

              <div className="workout-row">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Mashg‘ulot eslatmalari</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Kunlik mashq vaqti kelganda bildirishnoma
                  </div>
                </div>
                <button
                  type="button"
                  className={`switch ${state.profile.notifications.workoutReminders ? 'on' : ''}`}
                  onClick={() => toggleNotifSetting('workoutReminders')}
                  aria-label="Mashg'ulot eslatmalari"
                >
                  <span className="switch-thumb" />
                </button>
              </div>

              <div className="workout-row">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Suv ichish eslatmalari</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Har 2 soatda gidratatsiya nazorati
                  </div>
                </div>
                <button
                  type="button"
                  className={`switch ${state.profile.notifications.waterReminders ? 'on' : ''}`}
                  onClick={() => toggleNotifSetting('waterReminders')}
                  aria-label="Suv eslatmalari"
                >
                  <span className="switch-thumb" />
                </button>
              </div>

              <div className="workout-row">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Haftalik hisobot</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Yakshanba kuni umumiy progress xulosasi
                  </div>
                </div>
                <button
                  type="button"
                  className={`switch ${state.profile.notifications.weeklyReport ? 'on' : ''}`}
                  onClick={() => toggleNotifSetting('weeklyReport')}
                  aria-label="Haftalik hisobot"
                >
                  <span className="switch-thumb" />
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 8 }}>
              Ma’lumotlarni boshqarish
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 0 }}>
              Barcha mashqlar, ovqatlar, suv va profil sozlamalari brauzeringizdagi{' '}
              <code>localStorage</code> xotirasida saqlanadi.
            </p>
            <button type="button" className="btn btn-danger" onClick={resetAllDemoData}>
              <RotateCcw size={16} /> Demo ma’lumotlarni tiklash
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
