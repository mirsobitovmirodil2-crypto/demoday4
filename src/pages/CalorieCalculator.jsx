import { Calculator, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FOOD_DATABASE } from '../data/foodData';

export default function CalorieCalculator() {
  const [query, setQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [grams, setGrams] = useState('100');
  const [showDropdown, setShowDropdown] = useState(false);
  const [calcHistory, setCalcHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sf_calc_history') || '[]');
    } catch {
      return [];
    }
  });
  const [historyOpen, setHistoryOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FOOD_DATABASE.slice(0, 8);
    return FOOD_DATABASE.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [query]);

  const gramsNum = Math.max(0, Number(grams) || 0);
  const totalCalories = selectedFood
    ? Math.round((gramsNum * selectedFood.caloriesPer100g) / 100)
    : 0;
  const totalProtein = selectedFood
    ? ((gramsNum * selectedFood.protein) / 100).toFixed(1)
    : '—';
  const totalFat = selectedFood
    ? ((gramsNum * selectedFood.fat) / 100).toFixed(1)
    : '—';
  const totalCarbs = selectedFood
    ? ((gramsNum * selectedFood.carbs) / 100).toFixed(1)
    : '—';

  const handleSelect = (food) => {
    setSelectedFood(food);
    setQuery(food.name);
    setShowDropdown(false);
  };

  const handleAdd = () => {
    if (!selectedFood || gramsNum <= 0) return;
    const entry = {
      id: Date.now(),
      food: selectedFood.name,
      emoji: selectedFood.emoji,
      grams: gramsNum,
      calories: totalCalories,
      protein: totalProtein,
      fat: totalFat,
      carbs: totalCarbs,
    };
    const next = [entry, ...calcHistory].slice(0, 20);
    setCalcHistory(next);
    localStorage.setItem('sf_calc_history', JSON.stringify(next));
    setQuery('');
    setSelectedFood(null);
    setGrams('100');
  };

  const clearHistory = () => {
    setCalcHistory([]);
    localStorage.removeItem('sf_calc_history');
  };

  const historyTotal = calcHistory.reduce((s, e) => s + e.calories, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Kaloriya Kalkulyatori</h1>
          <p className="page-subtitle">
            Ovqat nomini toping, gramm miqdorini kiriting — kaloriya avtomatik hisoblanadi.
          </p>
        </div>
      </div>

      <div className="dashboard-grid" style={{ alignItems: 'start' }}>
        {/* Left: calculator panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <Calculator size={18} style={{ color: 'var(--accent-text)' }} />
                Mahsulot tanlash
              </h3>
            </div>

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                className="input"
                style={{ paddingLeft: 38 }}
                placeholder="Mahsulot nomini kiriting (masalan: guruch, banan, osh)..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                  if (!e.target.value) setSelectedFood(null);
                }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                autoComplete="off"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); setSelectedFood(null); }}
                  style={{
                    position: 'absolute', right: 10, top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  <X size={16} />
                </button>
              )}

              {showDropdown && filtered.length > 0 && (
                <div
                  style={{
                    position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
                    background: 'var(--bg-surface)', border: '1px solid var(--border-strong)',
                    borderRadius: 14, zIndex: 50, maxHeight: 280, overflowY: 'auto',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  {filtered.map((food) => (
                    <button
                      key={food.id}
                      type="button"
                      onMouseDown={() => handleSelect(food)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        width: '100%', padding: '11px 14px', background: 'none',
                        border: 'none', cursor: 'pointer', textAlign: 'left',
                        color: 'var(--text-primary)', borderBottom: '1px solid var(--border-subtle)',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>{food.emoji}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{food.name}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                          {food.category} · {food.caloriesPer100g} kkal/100g
                        </div>
                      </div>
                      <span className="tag tag-accent">{food.caloriesPer100g} kkal</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Grams input */}
            <div className="form-grid" style={{ marginBottom: 16 }}>
              <div className="form-field">
                <label className="form-label">Miqdor (gramm)</label>
                <input
                  type="number"
                  className="input"
                  min="1"
                  max="5000"
                  step="10"
                  value={grams}
                  onChange={(e) => setGrams(e.target.value)}
                  placeholder="Masalan: 250"
                />
              </div>
              <div className="form-field">
                <label className="form-label">100g uchun kaloriya</label>
                <div
                  className="input"
                  style={{ background: 'var(--bg-surface)', cursor: 'default', color: selectedFood ? 'var(--accent-text)' : 'var(--text-muted)', fontWeight: 700 }}
                >
                  {selectedFood ? `${selectedFood.caloriesPer100g} kkal` : '— Mahsulot tanlang'}
                </div>
              </div>
            </div>

            {/* Quick gram presets */}
            <div className="pill-group" style={{ marginBottom: 18 }}>
              {[50, 100, 150, 200, 300, 500].map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`pill-btn ${grams === String(g) ? 'active' : ''}`}
                  onClick={() => setGrams(String(g))}
                >
                  {g}g
                </button>
              ))}
            </div>

            {/* Result */}
            <div
              style={{
                background: selectedFood ? 'var(--accent-dim)' : 'var(--bg-surface-2)',
                border: `1px solid ${selectedFood ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                borderRadius: 18,
                padding: '20px 22px',
                marginBottom: 18,
                transition: 'all 0.3s ease',
              }}
            >
              <div
                style={{
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {selectedFood ? `${selectedFood.emoji} ${selectedFood.name} · ${gramsNum}g` : 'Mahsulot tanlanmagan'}
                  </div>
                  <div
                    style={{
                      fontSize: '2.6rem', fontWeight: 800, letterSpacing: '-0.03em',
                      color: selectedFood ? 'var(--accent-text)' : 'var(--text-muted)',
                      lineHeight: 1.1,
                    }}
                  >
                    {selectedFood ? `${totalCalories}` : '—'}
                    <span style={{ fontSize: '1.1rem', fontWeight: 600, marginLeft: 6 }}>kkal</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Formula: ({gramsNum}g × {selectedFood?.caloriesPer100g ?? '?'}) / 100
                  </div>
                </div>
                {selectedFood && (
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <span className="tag tag-accent">O: {totalProtein}g</span>
                    <span className="tag tag-info">U: {totalCarbs}g</span>
                    <span className="tag tag-warning">Y: {totalFat}g</span>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleAdd}
              disabled={!selectedFood || gramsNum <= 0}
            >
              <Calculator size={16} /> Tariхga qo'shish
            </button>
          </div>

          {/* Selected food detail card */}
          {selectedFood && (
            <div className="card" style={{ animation: 'fadeSlideIn 0.25s ease' }}>
              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16,
                }}
              >
                <span
                  style={{
                    fontSize: '2.8rem', lineHeight: 1,
                    background: 'var(--bg-surface-2)',
                    borderRadius: 14, padding: '8px 12px',
                  }}
                >
                  {selectedFood.emoji}
                </span>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{selectedFood.name}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {selectedFood.description}
                  </div>
                  <span className="tag tag-info" style={{ marginTop: 6 }}>
                    {selectedFood.category}
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10,
                }}
              >
                {[
                  { label: 'Kaloriya (100g)', value: `${selectedFood.caloriesPer100g} kkal`, color: 'var(--accent-text)' },
                  { label: 'Oqsil', value: `${selectedFood.protein}g`, color: 'var(--accent-text)' },
                  { label: 'Uglevod', value: `${selectedFood.carbs}g`, color: 'var(--info)' },
                  { label: "Yog'", value: `${selectedFood.fat}g`, color: 'var(--warning)' },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      background: 'var(--bg-surface-2)', borderRadius: 12, padding: '12px 14px',
                    }}
                  >
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{item.label}</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: item.color, marginTop: 4 }}>
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 12, padding: '8px 12px',
                  background: 'var(--warning-dim)', borderRadius: 10,
                  fontSize: '0.76rem', color: 'var(--warning)',
                }}
              >
                ⚠️ Qiymatlar 100 gramm uchun taxminiy hisoblanadi. Haqiqiy miqdor tayyorlash usuliga qarab farq qilishi mumkin.
              </div>
            </div>
          )}
        </div>

        {/* Right: history */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              Hisob-kitob tarixi
              {calcHistory.length > 0 && (
                <span className="tag tag-accent" style={{ marginLeft: 8 }}>
                  {calcHistory.length} ta
                </span>
              )}
            </h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setHistoryOpen((p) => !p)}
              >
                {historyOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {calcHistory.length > 0 && (
                <button type="button" className="btn btn-danger btn-sm" onClick={clearHistory}>
                  <X size={14} /> Tozalash
                </button>
              )}
            </div>
          </div>

          {calcHistory.length > 0 && (
            <div
              style={{
                background: 'var(--accent-dim)', borderRadius: 14, padding: '14px 16px',
                marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}
            >
              <span style={{ fontWeight: 700 }}>Jami qo'shilgan:</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-text)' }}>
                {historyTotal} kkal
              </span>
            </div>
          )}

          {calcHistory.length === 0 ? (
            <div
              style={{
                padding: '40px 20px', textAlign: 'center',
                color: 'var(--text-secondary)',
              }}
            >
              <Calculator size={36} style={{ marginBottom: 10, opacity: 0.4 }} />
              <div>Hisob-kitob tarixingiz shu yerda ko'rinadi.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {calcHistory.slice(0, historyOpen ? undefined : 8).map((entry) => (
                <div key={entry.id} className="workout-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ fontSize: '1.4rem' }}>{entry.emoji}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{entry.food}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {entry.grams}g · O:{entry.protein}g U:{entry.carbs}g Y:{entry.fat}g
                      </div>
                    </div>
                  </div>
                  <span className="tag tag-accent" style={{ flexShrink: 0 }}>
                    {entry.calories} kkal
                  </span>
                </div>
              ))}
              {calcHistory.length > 8 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setHistoryOpen((p) => !p)}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {historyOpen ? "Yig'ish" : `Yana ${calcHistory.length - 8} ta ko'rsatish`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
