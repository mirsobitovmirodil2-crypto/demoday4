import { RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COMPARISON_FOODS } from '../data/foodData';

export default function FoodComparison() {
  const [targetCalories, setTargetCalories] = useState('500');

  const kcal = Math.max(50, Math.min(5000, Number(targetCalories) || 500));

  const comparisons = useMemo(() => {
    return COMPARISON_FOODS.map((food) => ({
      ...food,
      grams: (kcal / food.caloriesPer100g) * 100,
    })).sort((a, b) => b.grams - a.grams);
  }, [kcal]);

  const QUICK_TARGETS = [100, 200, 300, 500, 800, 1000, 1500, 2000];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Oziq-ovqat Taqqoslash</h1>
          <p className="page-subtitle">
            Berilgan kaloriya miqdori turli mahsulotlarda qancha grammga to'g'ri kelishini ko'ring.
          </p>
        </div>
      </div>

      {/* Calorie input */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex', flexWrap: 'wrap', alignItems: 'center',
            gap: 18, marginBottom: 16,
          }}
        >
          <div>
            <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>
              Qancha kaloriyani taqqoslash kerak? (kkal)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input
                type="number"
                className="input"
                style={{ width: 160, fontSize: '1.1rem', fontWeight: 700 }}
                min="50"
                max="5000"
                step="50"
                value={targetCalories}
                onChange={(e) => setTargetCalories(e.target.value)}
              />
              <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--accent-text)' }}>kkal</span>
            </div>
          </div>

          <div>
            <div className="form-label" style={{ marginBottom: 8 }}>Tezkor tanlash:</div>
            <div className="pill-group">
              {QUICK_TARGETS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`pill-btn ${Number(targetCalories) === t ? 'active' : ''}`}
                  onClick={() => setTargetCalories(String(t))}
                >
                  {t} kkal
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setTargetCalories('500')}
            title="Standart qiymatga qaytarish"
          >
            <RefreshCw size={14} /> Tiklash
          </button>
        </div>

        <div
          style={{
            padding: '14px 18px', borderRadius: 14,
            background: 'var(--accent-dim)', border: '1px solid var(--border-strong)',
            display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--accent-text)' }}>
            {kcal} kkal
          </span>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            quyidagi mahsulotlarda necha grammga tengligini ko'ring →
          </span>
        </div>
      </div>

      {/* Comparison cards grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 16,
          marginBottom: 28,
        }}
      >
        {comparisons.map((food, idx) => {
          const grams = food.grams;
          const isLarge = grams > 800;
          const isSmall = grams < 100;
          return (
            <div
              key={food.id}
              className="card"
              style={{
                textAlign: 'center',
                borderColor: idx === 0 ? 'var(--border-strong)' : undefined,
                background: idx === 0 ? 'var(--accent-dim)' : undefined,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {idx === 0 && (
                <span
                  className="tag tag-accent"
                  style={{ position: 'absolute', top: 10, right: 10, fontSize: '0.68rem' }}
                >
                  Eng ko'p
                </span>
              )}
              {idx === comparisons.length - 1 && (
                <span
                  className="tag tag-danger"
                  style={{ position: 'absolute', top: 10, right: 10, fontSize: '0.68rem' }}
                >
                  Eng kam
                </span>
              )}

              <div
                style={{
                  fontSize: '3rem', lineHeight: 1, marginBottom: 8,
                  display: 'block', textAlign: 'center',
                }}
              >
                {food.emoji}
              </div>

              <div
                style={{
                  fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em',
                  color: isLarge ? 'var(--info)' : isSmall ? 'var(--danger)' : 'var(--text-primary)',
                }}
              >
                {Math.round(grams)}g
              </div>

              <div style={{ fontSize: '0.88rem', fontWeight: 700, margin: '6px 0 4px' }}>
                {food.name}
              </div>

              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                {food.caloriesPer100g} kkal/100g
              </div>

              {/* Visual proportional bar */}
              <div
                style={{
                  width: '100%', height: 8, background: 'var(--bg-surface-2)',
                  borderRadius: 999, overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min(100, (grams / comparisons[0].grams) * 100)}%`,
                    background: 'linear-gradient(90deg, #8ae234, #b7f36b)',
                    borderRadius: 999,
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>

              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 6 }}>
                {((grams / comparisons[0].grams) * 100).toFixed(0)}%
              </div>
            </div>
          );
        })}
      </div>

      {/* Insight summary */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 16 }}>
          💡 Qiziqarli taqqoslashlar ({kcal} kkal)
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 12,
          }}
        >
          {[
            { emoji: '🍚', label: 'Osh (Palov)', cal: 198 },
            { emoji: '🍌', label: 'Banan', cal: 89 },
            { emoji: '🥚', label: 'Tuxum', cal: 155 },
            { emoji: '🍗', label: 'Tovuq ko\'kragi', cal: 165 },
          ].map((item) => {
            const g = Math.round((kcal / item.cal) * 100);
            const servings =
              item.label === 'Tuxum' ? Math.round(g / 60) : item.label === 'Banan' ? Math.round(g / 118) : null;
            return (
              <div
                key={item.label}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px',
                  background: 'var(--bg-surface-2)', borderRadius: 14,
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ fontSize: '2rem' }}>{item.emoji}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 3 }}>
                    {item.label}
                  </div>
                  <div style={{ color: 'var(--accent-text)', fontWeight: 800, fontSize: '1.05rem' }}>
                    {g}g
                    {servings !== null && (
                      <span style={{ fontWeight: 500, fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: 6 }}>
                        (~{servings} dona)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
