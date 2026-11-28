import { Plus, Search, Trash2, UtensilsCrossed } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FOOD_DATABASE, MEAL_TYPES } from '../data/foodData';

const STORAGE_KEY = 'sf_meal_planner_v1';

function loadPlanner() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function savePlanner(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // ignore quota errors
    void e;
  }
}

// planner shape: { [date]: { [mealType]: [ { id, name, emoji, grams, calories, protein, carbs, fat } ] } }

export default function MealPlanner() {
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().slice(0, 10);
  });
  const [planner, setPlanner] = useState(loadPlanner);
  const [activeTab, setActiveTab] = useState(MEAL_TYPES[0]);

  // Food search state per meal type (we reuse one modal)
  const [searchQuery, setSearchQuery] = useState('');
  const [grams, setGrams] = useState('100');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);
  const [addingForMeal, setAddingForMeal] = useState(null); // which meal type panel is expanded
  const searchRef = useRef(null);

  // Persist on change
  useEffect(() => {
    savePlanner(planner);
  }, [planner]);

  const getMeals = (mealType) => (planner[selectedDate] || {})[mealType] || [];

  const allMeals = useMemo(() => {
    return MEAL_TYPES.flatMap((t) => (planner[selectedDate] || {})[t] || []);
  }, [planner, selectedDate]);

  const totalCalories = allMeals.reduce((s, m) => s + (m.calories || 0), 0);
  const totalProtein = allMeals.reduce((s, m) => s + (m.protein || 0), 0).toFixed(1);
  const totalCarbs = allMeals.reduce((s, m) => s + (m.carbs || 0), 0).toFixed(1);
  const totalFat = allMeals.reduce((s, m) => s + (m.fat || 0), 0).toFixed(1);

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FOOD_DATABASE.slice(0, 8);
    return FOOD_DATABASE.filter(
      (f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [searchQuery]);

  const gramsNum = Math.max(0, Number(grams) || 0);
  const calcCalories = selectedFood
    ? Math.round((gramsNum * selectedFood.caloriesPer100g) / 100)
    : 0;

  const handleAddMeal = (mealType) => {
    if (!selectedFood || gramsNum <= 0) return;
    const entry = {
      id: `${Date.now()}-${Math.random()}`,
      name: selectedFood.name,
      emoji: selectedFood.emoji,
      grams: gramsNum,
      calories: calcCalories,
      protein: parseFloat(((gramsNum * selectedFood.protein) / 100).toFixed(1)),
      carbs: parseFloat(((gramsNum * selectedFood.carbs) / 100).toFixed(1)),
      fat: parseFloat(((gramsNum * selectedFood.fat) / 100).toFixed(1)),
    };

    setPlanner((prev) => {
      const dayData = prev[selectedDate] || {};
      const mealList = dayData[mealType] || [];
      return {
        ...prev,
        [selectedDate]: {
          ...dayData,
          [mealType]: [...mealList, entry],
        },
      };
    });

    setSearchQuery('');
    setSelectedFood(null);
    setGrams('100');
    setAddingForMeal(null);
  };

  const handleDeleteMeal = (mealType, mealId) => {
    setPlanner((prev) => {
      const dayData = prev[selectedDate] || {};
      return {
        ...prev,
        [selectedDate]: {
          ...dayData,
          [mealType]: (dayData[mealType] || []).filter((m) => m.id !== mealId),
        },
      };
    });
  };

  const clearDay = () => {
    setPlanner((prev) => {
      const next = { ...prev };
      delete next[selectedDate];
      return next;
    });
  };

  // Date navigation helpers
  const changeDate = (delta) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d.toISOString().slice(0, 10));
  };

  const formattedDate = new Intl.DateTimeFormat('uz-UZ', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(selectedDate + 'T12:00:00'));

  const MEAL_EMOJIS = {
    'Nonushta': '🌅',
    'Tushlik': '☀️',
    'Kechki ovqat': '🌙',
    'Kechki tamaddi': '🍵',
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ovqat Rejalashtiruvchi</h1>
          <p className="page-subtitle">
            Nonushta, tushlik va kechki ovqatni rejalashtiring, kaloriyangizni kuzating.
          </p>
        </div>
        {allMeals.length > 0 && (
          <button type="button" className="btn btn-danger btn-sm" onClick={clearDay}>
            <Trash2 size={15} /> Kunni tozalash
          </button>
        )}
      </div>

      {/* Date selector bar */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'flex', flexWrap: 'wrap', alignItems: 'center',
            justifyContent: 'space-between', gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => changeDate(-1)}
            >
              ←
            </button>
            <input
              type="date"
              className="input"
              style={{ width: 180 }}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || new Date().toISOString().slice(0, 10))}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => changeDate(1)}
            >
              →
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))}
            >
              Bugun
            </button>
          </div>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
            {formattedDate}
          </span>
        </div>
      </div>

      {/* Daily Summary */}
      <div className="kpi-grid" style={{ marginBottom: 22 }}>
        {[
          { label: "Jami kaloriya", value: `${totalCalories} kkal`, color: 'var(--accent-text)', bg: 'var(--accent-dim)' },
          { label: 'Oqsil', value: `${totalProtein}g`, color: '#B7F36B', bg: 'rgba(183,243,107,0.1)' },
          { label: 'Uglevod', value: `${totalCarbs}g`, color: 'var(--info)', bg: 'var(--info-dim)' },
          { label: "Yog'", value: `${totalFat}g`, color: 'var(--warning)', bg: 'var(--warning-dim)' },
        ].map((item) => (
          <div
            key={item.label}
            className="card"
            style={{ background: item.bg, borderColor: 'transparent', textAlign: 'center' }}
          >
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: item.color }}>{item.value}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Meal type tabs */}
      <div className="pill-group" style={{ marginBottom: 20 }}>
        {MEAL_TYPES.map((type) => {
          const count = getMeals(type).length;
          const cal = getMeals(type).reduce((s, m) => s + (m.calories || 0), 0);
          return (
            <button
              key={type}
              type="button"
              className={`pill-btn ${activeTab === type ? 'active' : ''}`}
              onClick={() => setActiveTab(type)}
            >
              {MEAL_EMOJIS[type]} {type}
              {count > 0 && (
                <span
                  style={{
                    marginLeft: 6, fontSize: '0.72rem', background: activeTab === type ? 'rgba(0,0,0,0.2)' : 'var(--accent-dim)',
                    color: activeTab === type ? 'inherit' : 'var(--accent-text)',
                    padding: '1px 7px', borderRadius: 999, fontWeight: 700,
                  }}
                >
                  {cal} kkal
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active meal panel */}
      {MEAL_TYPES.map((mealType) => {
        if (mealType !== activeTab) return null;
        const meals = getMeals(mealType);
        const mealTotal = meals.reduce((s, m) => s + (m.calories || 0), 0);
        return (
          <div key={mealType}>
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <h3 className="card-title">
                  <span style={{ fontSize: '1.2rem' }}>{MEAL_EMOJIS[mealType]}</span>
                  {mealType}
                  {meals.length > 0 && (
                    <span className="tag tag-accent" style={{ marginLeft: 8 }}>
                      {mealTotal} kkal
                    </span>
                  )}
                </h3>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setAddingForMeal(addingForMeal === mealType ? null : mealType)}
                >
                  <Plus size={15} /> Ovqat qo'shish
                </button>
              </div>

              {/* Add food inline form */}
              {addingForMeal === mealType && (
                <div
                  style={{
                    background: 'var(--bg-surface-2)', borderRadius: 16,
                    padding: 16, marginBottom: 16, border: '1px solid var(--border-strong)',
                    animation: 'fadeSlideIn 0.2s ease',
                  }}
                >
                  <div style={{ position: 'relative', marginBottom: 12 }}>
                    <Search
                      size={15}
                      style={{
                        position: 'absolute', left: 11, top: '50%',
                        transform: 'translateY(-50%)', color: 'var(--text-muted)',
                      }}
                    />
                    <input
                      ref={searchRef}
                      type="text"
                      className="input"
                      style={{ paddingLeft: 34 }}
                      placeholder="Mahsulot nomini kiriting..."
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }}
                      onFocus={() => setShowDropdown(true)}
                      onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
                      autoFocus
                    />
                    {showDropdown && filteredFoods.length > 0 && (
                      <div
                        style={{
                          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
                          background: 'var(--bg-surface)', border: '1px solid var(--border-strong)',
                          borderRadius: 12, zIndex: 50, maxHeight: 240, overflowY: 'auto',
                          boxShadow: 'var(--shadow-card)',
                        }}
                      >
                        {filteredFoods.map((food) => (
                          <button
                            key={food.id}
                            type="button"
                            onMouseDown={() => {
                              setSelectedFood(food);
                              setSearchQuery(food.name);
                              setShowDropdown(false);
                            }}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 10,
                              width: '100%', padding: '10px 13px', background: 'none',
                              border: 'none', cursor: 'pointer', textAlign: 'left',
                              color: 'var(--text-primary)', borderBottom: '1px solid var(--border-subtle)',
                            }}
                          >
                            <span style={{ fontSize: '1.3rem' }}>{food.emoji}</span>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{food.name}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                {food.caloriesPer100g} kkal/100g
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div className="form-field" style={{ flex: '1 1 100px' }}>
                      <label className="form-label">Miqdor (g)</label>
                      <input
                        type="number"
                        className="input"
                        min="10" max="2000" step="10"
                        value={grams}
                        onChange={(e) => setGrams(e.target.value)}
                      />
                    </div>

                    {selectedFood && (
                      <div
                        style={{
                          flex: '1 1 140px', padding: '10px 14px', borderRadius: 12,
                          background: 'var(--accent-dim)', border: '1px solid var(--border-strong)',
                        }}
                      >
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>Hisoblangan</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-text)' }}>
                          {calcCalories} kkal
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                          O:{((gramsNum * selectedFood.protein) / 100).toFixed(1)}g
                          {' '}U:{((gramsNum * selectedFood.carbs) / 100).toFixed(1)}g
                          {' '}Y:{((gramsNum * selectedFood.fat) / 100).toFixed(1)}g
                        </div>
                      </div>
                    )}

                    <div className="pill-group">
                      {[100, 150, 200, 300].map((g) => (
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

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleAddMeal(mealType)}
                        disabled={!selectedFood || gramsNum <= 0}
                      >
                        <Plus size={15} /> Qo'shish
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          setAddingForMeal(null);
                          setSelectedFood(null);
                          setSearchQuery('');
                          setGrams('100');
                        }}
                      >
                        Bekor
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Meal list */}
              {meals.length === 0 ? (
                <div
                  style={{
                    padding: '30px 20px', textAlign: 'center',
                    color: 'var(--text-secondary)', background: 'var(--bg-surface-2)',
                    borderRadius: 14,
                  }}
                >
                  <UtensilsCrossed size={28} style={{ marginBottom: 8, opacity: 0.5 }} />
                  <div>Hali hech narsa qo'shilmagan.</div>
                  <div style={{ fontSize: '0.8rem', marginTop: 4 }}>
                    "Ovqat qo'shish" tugmasini bosing.
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {meals.map((meal) => (
                    <div key={meal.id} className="workout-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{meal.emoji}</span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{meal.name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                            {meal.grams}g · O:{meal.protein}g U:{meal.carbs}g Y:{meal.fat}g
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <span className="tag tag-accent">{meal.calories} kkal</span>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteMeal(mealType, meal.id)}
                          aria-label="O'chirish"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Meal subtotal */}
                  <div
                    style={{
                      display: 'flex', justifyContent: 'flex-end', gap: 10,
                      padding: '10px 14px', background: 'var(--bg-surface-2)',
                      borderRadius: 12, marginTop: 4,
                    }}
                  >
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                      {mealType} jami:
                    </span>
                    <strong style={{ color: 'var(--accent-text)' }}>{mealTotal} kkal</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Full-day overview table */}
      {allMeals.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <h3 className="card-title" style={{ marginBottom: 16 }}>
            📋 Kun bo'yicha to'liq ko'rinish
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr>
                  {['Vaqt', 'Ovqat', 'Miqdor', 'Kaloriya', 'Oqsil', 'Uglevod', "Yog'"].map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: '10px 12px', textAlign: 'left',
                        color: 'var(--text-secondary)', fontWeight: 700,
                        borderBottom: '1px solid var(--border-subtle)', whiteSpace: 'nowrap',
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MEAL_TYPES.flatMap((type) =>
                  getMeals(type).map((m) => (
                    <tr
                      key={m.id}
                      style={{ borderBottom: '1px solid var(--border-subtle)' }}
                    >
                      <td style={{ padding: '9px 12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {type}
                      </td>
                      <td style={{ padding: '9px 12px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {m.emoji} {m.name}
                      </td>
                      <td style={{ padding: '9px 12px' }}>{m.grams}g</td>
                      <td style={{ padding: '9px 12px', color: 'var(--accent-text)', fontWeight: 700 }}>
                        {m.calories}
                      </td>
                      <td style={{ padding: '9px 12px', color: '#B7F36B' }}>{m.protein}g</td>
                      <td style={{ padding: '9px 12px', color: 'var(--info)' }}>{m.carbs}g</td>
                      <td style={{ padding: '9px 12px', color: 'var(--warning)' }}>{m.fat}g</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr style={{ background: 'var(--accent-dim)', fontWeight: 800 }}>
                  <td colSpan={3} style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>
                    JAMI
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--accent-text)' }}>{totalCalories}</td>
                  <td style={{ padding: '10px 12px', color: '#B7F36B' }}>{totalProtein}g</td>
                  <td style={{ padding: '10px 12px', color: 'var(--info)' }}>{totalCarbs}g</td>
                  <td style={{ padding: '10px 12px', color: 'var(--warning)' }}>{totalFat}g</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
