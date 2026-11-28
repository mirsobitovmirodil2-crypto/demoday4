import {
  Check,
  Clock,
  Dumbbell,
  Flame,
  Info,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSmartFit } from '../context/useSmartFit';

const CATEGORIES = ['Barchasi', 'HIIT', 'Kuch', 'Kardio', 'Core', 'Yoga'];
const DIFFICULTIES = ['Barchasi', "Boshlang'ich", "O'rta", 'Yuqori'];

export default function Workouts() {
  const {
    state,
    globalSearch,
    setGlobalSearch,
    toggleWorkoutComplete,
    toggleWorkoutInPlan,
    addWorkout,
    deleteWorkout,
    startTimerWithPreset,
  } = useSmartFit();

  const [category, setCategory] = useState('Barchasi');
  const [difficulty, setDifficulty] = useState('Barchasi');
  const [localSearch, setLocalSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState(null);

  const [form, setForm] = useState({
    title: '',
    category: 'Kuch',
    duration: '30',
    calories: '260',
    difficulty: "O'rta",
    muscles: 'Butun tana',
    sets: '4 set × 12 takror',
    description: '',
  });

  const activeQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filteredWorkouts = useMemo(() => {
    return state.workouts.filter((w) => {
      const matchesCat = category === 'Barchasi' || w.category === category;
      const matchesDiff = difficulty === 'Barchasi' || w.difficulty === difficulty;
      const matchesQuery =
        !activeQuery ||
        w.title.toLowerCase().includes(activeQuery) ||
        w.category.toLowerCase().includes(activeQuery) ||
        w.muscles.toLowerCase().includes(activeQuery);
      return matchesCat && matchesDiff && matchesQuery;
    });
  }, [state.workouts, category, difficulty, activeQuery]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addWorkout(form);
    setForm({
      title: '',
      category: 'Kuch',
      duration: '30',
      calories: '260',
      difficulty: "O'rta",
      muscles: 'Butun tana',
      sets: '4 set × 12 takror',
      description: '',
    });
    setIsAddOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mashqlar katalogi</h1>
          <p className="page-subtitle">
            Kategoriyalar bo‘yicha mashqlarni tanlang, yangi mashq qo‘shing va taymerda ishga tushiring.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => setIsAddOpen(true)}>
          <Plus size={17} /> Yangi mashq qo‘shish
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            marginBottom: 14,
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 420 }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 38 }}
              placeholder="Mashq nomi yoki mushak guruhini qidiring..."
              value={localSearch || globalSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setGlobalSearch(e.target.value);
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Qiyinlik:
            </span>
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                className={`pill-btn ${difficulty === diff ? 'active' : ''}`}
                onClick={() => setDifficulty(diff)}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        <div className="pill-group">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Workouts Grid */}
      {filteredWorkouts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <Dumbbell size={36} style={{ color: 'var(--text-muted)', marginBottom: 10 }} />
          <h3 style={{ margin: '0 0 6px' }}>Mashqlar topilmadi</h3>
          <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)' }}>
            Qidiruv so‘zini o‘zgartiring yoki yangi shaxsiy mashq qo‘shing.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setCategory('Barchasi');
              setDifficulty('Barchasi');
              setLocalSearch('');
              setGlobalSearch('');
            }}
          >
            Filtrlarni tozalash
          </button>
        </div>
      ) : (
        <div className="three-col-grid">
          {filteredWorkouts.map((w) => (
            <div
              key={w.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderColor: w.completed ? 'var(--border-strong)' : undefined,
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <span className="tag tag-accent">{w.category}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      className={`tag ${
                        w.difficulty === 'Yuqori'
                          ? 'tag-danger'
                          : w.difficulty === "O'rta"
                            ? 'tag-warning'
                            : 'tag-info'
                      }`}
                    >
                      {w.difficulty}
                    </span>
                    {w.isCustom && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        style={{ padding: '4px 7px' }}
                        onClick={() => deleteWorkout(w.id)}
                        title="Mashqni o'chirish"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                <h3 style={{ margin: '0 0 6px', fontSize: '1.08rem', fontWeight: 700 }}>{w.title}</h3>
                <p
                  style={{
                    margin: '0 0 14px',
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                  }}
                >
                  {w.description}
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    marginBottom: 16,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={14} style={{ color: 'var(--accent-text)' }} />
                    {w.duration} daqiqa
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Flame size={14} style={{ color: 'var(--warning)' }} />
                    {w.calories} kkal
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${w.completed ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                  onClick={() => toggleWorkoutComplete(w.id)}
                >
                  <Check size={14} />
                  {w.completed ? 'Bajarildi' : 'Bajarish'}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => startTimerWithPreset(w.duration, w.title, true)}
                  title="Taymerni boshlash"
                >
                  <Play size={14} /> Taymer
                </button>

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSelectedWorkout(w)}
                  title="Batafsil ma'lumot"
                >
                  <Info size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Workout Modal */}
      {isAddOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h3 className="card-title">Yangi mashq qo‘shish</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setIsAddOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="form-grid">
              <div className="form-field full">
                <label className="form-label">Mashq nomi</label>
                <input
                  type="text"
                  className="input"
                  required
                  placeholder="Masalan: Gantel bilan yelka mashqi"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Kategoriya</label>
                <select
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.filter((c) => c !== 'Barchasi').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Qiyinlik darajasi</label>
                <select
                  className="select"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                >
                  {DIFFICULTIES.filter((d) => d !== 'Barchasi').map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Davomiyligi (daqiqa)</label>
                <input
                  type="number"
                  className="input"
                  min="5"
                  max="180"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Yoqiladigan kaloriya (kkal)</label>
                <input
                  type="number"
                  className="input"
                  min="20"
                  max="1500"
                  value={form.calories}
                  onChange={(e) => setForm({ ...form, calories: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Mushak guruhlari</label>
                <input
                  type="text"
                  className="input"
                  value={form.muscles}
                  onChange={(e) => setForm({ ...form, muscles: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Set va takrorlar</label>
                <input
                  type="text"
                  className="input"
                  value={form.sets}
                  onChange={(e) => setForm({ ...form, sets: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label className="form-label">Tavsif</label>
                <textarea
                  className="textarea"
                  rows={3}
                  placeholder="Mashq texnikasi va tavsiyalar..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div
                className="form-field full"
                style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsAddOpen(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  <Plus size={16} /> Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Workout Details Modal */}
      {selectedWorkout && (
        <div className="modal-backdrop" onClick={() => setSelectedWorkout(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="tag tag-accent">{selectedWorkout.category}</span>
                <h3 style={{ margin: '8px 0 0', fontSize: '1.25rem' }}>{selectedWorkout.title}</h3>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedWorkout(null)}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: 0 }}>
              {selectedWorkout.description}
            </p>

            <div
              className="form-grid"
              style={{
                background: 'var(--bg-surface-2)',
                padding: 14,
                borderRadius: 14,
                marginBottom: 18,
              }}
            >
              <div>
                <div className="form-label">Davomiylik</div>
                <strong>{selectedWorkout.duration} daqiqa</strong>
              </div>
              <div>
                <div className="form-label">Kaloriya</div>
                <strong>{selectedWorkout.calories} kkal</strong>
              </div>
              <div>
                <div className="form-label">Mushaklar</div>
                <strong>{selectedWorkout.muscles}</strong>
              </div>
              <div>
                <div className="form-label">Tuzilma</div>
                <strong>{selectedWorkout.sets}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  toggleWorkoutInPlan(selectedWorkout.id);
                  setSelectedWorkout(null);
                }}
              >
                {selectedWorkout.inTodayPlan ? 'Bugungi rejadan olish' : 'Bugungi rejaga qo‘shish'}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  startTimerWithPreset(selectedWorkout.duration, selectedWorkout.title, true);
                  setSelectedWorkout(null);
                }}
              >
                <Play size={15} /> Taymerda boshlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
