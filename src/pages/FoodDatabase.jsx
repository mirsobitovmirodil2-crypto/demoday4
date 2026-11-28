import { Info, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FOOD_CATEGORIES, FOOD_DATABASE } from '../data/foodData';

function NutrientBar({ value, max, color }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div
      style={{
        height: 6, borderRadius: 999, background: 'var(--bg-surface-2)', overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${pct}%`, height: '100%', borderRadius: 999, background: color,
          transition: 'width 0.4s ease',
        }}
      />
    </div>
  );
}

export default function FoodDatabase() {
  const [category, setCategory] = useState('Barchasi');
  const [query, setQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOOD_DATABASE.filter((f) => {
      const matchCat = category === 'Barchasi' || f.category === category;
      const matchQ =
        !q || f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [category, query]);

  // For bar chart: max per nutrient among filtered
  const maxCal = useMemo(() => Math.max(...filtered.map((f) => f.caloriesPer100g), 1), [filtered]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Oziq-ovqat Bazasi</h1>
          <p className="page-subtitle">
            O'zbek taomlari va keng tarqalgan mahsulotlarning 100g uchun tavsifiy ma'lumotlari.
          </p>
        </div>
        <span
          style={{
            padding: '8px 14px', borderRadius: 10,
            background: 'var(--warning-dim)', border: '1px solid var(--warning)',
            color: 'var(--warning)', fontSize: '0.8rem', fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 6,
          }}
        >
          <Info size={14} /> Qiymatlar taxminiy va namunaviy
        </span>
      </div>

      {/* Search + Filter */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'flex', flexWrap: 'wrap', gap: 14,
            alignItems: 'center', marginBottom: 14,
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 440 }}>
            <Search
              size={16}
              style={{
                position: 'absolute', left: 12, top: '50%',
                transform: 'translateY(-50%)', color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 38 }}
              placeholder="Mahsulot nomini qidirish..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {filtered.length} ta mahsulot
          </span>
        </div>

        <div className="pill-group">
          {FOOD_CATEGORIES.map((cat) => (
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

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: selectedFood
            ? 'minmax(0,1.6fr) minmax(0,1fr)'
            : 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 18,
          transition: 'grid-template-columns 0.3s ease',
          alignItems: 'start',
        }}
      >
        {/* Food cards grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: selectedFood ? '1fr' : 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16,
          }}
        >
          {filtered.length === 0 ? (
            <div
              className="card"
              style={{ gridColumn: '1/-1', textAlign: 'center', padding: '44px 20px' }}
            >
              <div style={{ fontSize: 48, marginBottom: 10 }}>🔍</div>
              <h3 style={{ margin: 0 }}>Mahsulot topilmadi</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Qidiruvni o'zgartirib ko'ring.</p>
            </div>
          ) : (
            filtered.map((food) => {
              const isSelected = selectedFood?.id === food.id;
              return (
                <div
                  key={food.id}
                  className="card"
                  style={{
                    cursor: 'pointer',
                    borderColor: isSelected ? 'var(--border-strong)' : undefined,
                    background: isSelected ? 'var(--accent-dim)' : undefined,
                    transition: 'all 0.2s ease',
                  }}
                  onClick={() => setSelectedFood(isSelected ? null : food)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedFood(isSelected ? null : food)}
                >
                  <div
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12,
                    }}
                  >
                    <span
                      style={{
                        fontSize: '2rem', lineHeight: 1, padding: '8px 10px',
                        background: 'var(--bg-surface-2)', borderRadius: 12,
                      }}
                    >
                      {food.emoji}
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 3 }}>
                        {food.name}
                      </div>
                      <span className="tag tag-info">{food.category}</span>
                    </div>
                    <div
                      style={{
                        fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent-text)',
                        flexShrink: 0,
                      }}
                    >
                      {food.caloriesPer100g}
                      <span style={{ fontSize: '0.68rem', fontWeight: 600 }}> kkal</span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 8, marginBottom: 10,
                    }}
                  >
                    {[
                      { label: 'Oqsil', value: food.protein, color: '#B7F36B' },
                      { label: 'Uglevod', value: food.carbs, color: '#4CC9F0' },
                      { label: "Yog'", value: food.fat, color: '#F5B942' },
                    ].map((n) => (
                      <div
                        key={n.label}
                        style={{
                          background: 'var(--bg-surface-2)', borderRadius: 10,
                          padding: '8px 10px',
                        }}
                      >
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                          {n.label}
                        </div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 800, color: n.color }}>
                          {n.value}g
                        </div>
                        <NutrientBar value={n.value} max={40} color={n.color} />
                      </div>
                    ))}
                  </div>

                  {/* Calorie bar relative to max */}
                  <div
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      fontSize: '0.76rem', color: 'var(--text-secondary)',
                    }}
                  >
                    <span>Kaloriya</span>
                    <div style={{ flex: 1, height: 6, background: 'var(--bg-surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%', borderRadius: 999,
                          width: `${Math.min(100, Math.round((food.caloriesPer100g / Math.max(1, maxCal)) * 100))}%`,
                          background: food.color || 'var(--accent)',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                    <span style={{ color: 'var(--accent-text)', fontWeight: 700 }}>
                      {food.caloriesPer100g}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Detail panel */}
        {selectedFood && (
          <div
            style={{
              position: 'sticky', top: 88,
              animation: 'fadeSlideIn 0.25s ease',
            }}
          >
            <div className="card">
              <div
                style={{
                  textAlign: 'center', marginBottom: 20,
                }}
              >
                <span
                  style={{
                    fontSize: '4rem', marginBottom: 10,
                    background: 'var(--bg-surface-2)', borderRadius: 18,
                    padding: '14px 20px', display: 'inline-block',
                  }}
                >
                  {selectedFood.emoji}
                </span>
                <h2 style={{ margin: '10px 0 4px', fontSize: '1.2rem' }}>{selectedFood.name}</h2>
                <span className="tag tag-info">{selectedFood.category}</span>
              </div>

              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', textAlign: 'center', margin: '0 0 20px' }}>
                {selectedFood.description}
              </p>

              {/* Macro breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'Kaloriya (100g)', value: `${selectedFood.caloriesPer100g} kkal`, color: 'var(--accent-text)', bar: 100 },
                  { label: 'Oqsil (Protein)', value: `${selectedFood.protein}g`, color: '#B7F36B', bar: Math.min(100, (selectedFood.protein / 35) * 100) },
                  { label: 'Uglevod (Carbs)', value: `${selectedFood.carbs}g`, color: '#4CC9F0', bar: Math.min(100, (selectedFood.carbs / 50) * 100) },
                  { label: "Yog' (Fat)", value: `${selectedFood.fat}g`, color: '#F5B942', bar: Math.min(100, (selectedFood.fat / 30) * 100) },
                  { label: 'Tolalar (Fiber)', value: `${selectedFood.fiber}g`, color: '#A78BFA', bar: Math.min(100, (selectedFood.fiber / 10) * 100) },
                ].map((item) => (
                  <div key={item.label}>
                    <div
                      style={{
                        display: 'flex', justifyContent: 'space-between',
                        marginBottom: 5, fontSize: '0.84rem',
                      }}
                    >
                      <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                      <strong style={{ color: item.color }}>{item.value}</strong>
                    </div>
                    <div style={{ height: 7, background: 'var(--bg-surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%', background: item.color, borderRadius: 999,
                          width: `${item.bar}%`, transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  padding: '10px 14px', background: 'var(--warning-dim)',
                  borderRadius: 10, fontSize: '0.76rem', color: 'var(--warning)',
                }}
              >
                ⚠️ Barcha qiymatlar 100g uchun taxminiy. Haqiqiy miqdor tayyorlash usuliga qarab o'zgarishi mumkin.
              </div>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 12, width: '100%' }}
                onClick={() => setSelectedFood(null)}
              >
                Yopish
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
