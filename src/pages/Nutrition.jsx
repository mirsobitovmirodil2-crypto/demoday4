import { Apple, Calculator, Flame, Plus, Trash2, Utensils } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import WaterTracker from '../components/WaterTracker';
import { useSmartFit } from '../context/useSmartFit';
import { QUICK_FOOD_PRESETS } from '../data/mockData';

const MEAL_CATEGORIES = ['Barchasi', 'Nonushta', 'Tushlik', 'Kechki ovqat', 'Tamaddi'];

const ACTIVITY_MULTIPLIERS = {
  sedentary: { label: 'Kam harakat (ofis)', factor: 1.2 },
  light: { label: 'Yengil faollik (haftada 1-3 kun)', factor: 1.375 },
  moderate: { label: "O'rta faollik (haftada 3-5 kun)", factor: 1.55 },
  active: { label: 'Yuqori faollik (haftada 6-7 kun)', factor: 1.725 },
};

const GOAL_OFFSETS = {
  lose: { label: 'Vazn tashlash (-400 kkal)', offset: -400 },
  maintain: { label: 'Vaznni saqlash (0 kkal)', offset: 0 },
  gain: { label: 'Mushak olish (+350 kkal)', offset: 350 },
};

export default function Nutrition() {
  const { state, stats, addMeal, deleteMeal, clearMeals, updateProfile } = useSmartFit();

  const [selectedMealCat, setSelectedMealCat] = useState('Barchasi');
  const [mealForm, setMealForm] = useState({
    name: '',
    category: 'Tushlik',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
  });

  // Calorie calculator state initialized from profile
  const [calc, setCalc] = useState({
    gender: state.profile.gender,
    age: String(state.profile.age),
    heightCm: String(state.profile.heightCm),
    weightKg: String(state.profile.weightKg),
    activity: state.profile.activityLevel || 'moderate',
    goal: state.profile.goal || 'maintain',
  });

  const calcResult = useMemo(() => {
    const age = Math.max(12, Number(calc.age) || 25);
    const height = Math.max(120, Number(calc.heightCm) || 175);
    const weight = Math.max(35, Number(calc.weightKg) || 70);

    // Mifflin-St Jeor formula
    const baseBmr =
      calc.gender === 'male'
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;

    const factor = ACTIVITY_MULTIPLIERS[calc.activity]?.factor || 1.55;
    const tdee = Math.round(baseBmr * factor);
    const targetCalories = Math.max(1200, tdee + (GOAL_OFFSETS[calc.goal]?.offset || 0));

    const proteinGrams = Math.round((targetCalories * 0.3) / 4);
    const carbsGrams = Math.round((targetCalories * 0.45) / 4);
    const fatGrams = Math.round((targetCalories * 0.25) / 9);

    return {
      bmr: Math.round(baseBmr),
      tdee,
      targetCalories,
      proteinGrams,
      carbsGrams,
      fatGrams,
    };
  }, [calc]);

  const filteredMeals = useMemo(() => {
    if (selectedMealCat === 'Barchasi') return state.meals;
    return state.meals.filter((m) => m.category === selectedMealCat);
  }, [state.meals, selectedMealCat]);

  const macroChartData = [
    { name: 'Oqsil (g)', value: Math.max(1, stats.totalProtein), color: '#B7F36B' },
    { name: 'Uglevod (g)', value: Math.max(1, stats.totalCarbs), color: '#4CC9F0' },
    { name: "Yog' (g)", value: Math.max(1, stats.totalFat), color: '#F5B942' },
  ];

  const remainingCalories = state.profile.dailyCalorieGoal - stats.totalIntakeCalories;

  const handleAddMeal = (e) => {
    e.preventDefault();
    if (!mealForm.name.trim() || !mealForm.calories) return;
    addMeal(mealForm);
    setMealForm({
      name: '',
      category: mealForm.category,
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
    });
  };

  const applyCalculatedGoal = () => {
    updateProfile({
      gender: calc.gender,
      age: Number(calc.age) || state.profile.age,
      heightCm: Number(calc.heightCm) || state.profile.heightCm,
      weightKg: Number(calc.weightKg) || state.profile.weightKg,
      activityLevel: calc.activity,
      goal: calc.goal,
      dailyCalorieGoal: calcResult.targetCalories,
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ovqatlanish va Kaloriya</h1>
          <p className="page-subtitle">
            Kunlik ovqatlarni kiriting, makronutrientlarni kuzating va shaxsiy kaloriya me’yoringizni hisoblang.
          </p>
        </div>
        {state.meals.length > 0 && (
          <button type="button" className="btn btn-danger btn-sm" onClick={clearMeals}>
            <Trash2 size={15} /> Kunlik ro‘yxatni tozalash
          </button>
        )}
      </div>

      {/* Top Calorie & Macro Overview */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Flame size={18} style={{ color: 'var(--accent-text)' }} />
              Kunlik kaloriya balansi
            </h3>
            <span className={`tag ${remainingCalories >= 0 ? 'tag-accent' : 'tag-danger'}`}>
              {remainingCalories >= 0
                ? `${remainingCalories} kkal qoldi`
                : `${Math.abs(remainingCalories)} kkal oshdi`}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 14,
              marginBottom: 18,
            }}
          >
            <div style={{ background: 'var(--bg-surface-2)', padding: 14, borderRadius: 14 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Iste’mol qilindi</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: 4 }}>
                {stats.totalIntakeCalories} kkal
              </div>
            </div>
            <div style={{ background: 'var(--bg-surface-2)', padding: 14, borderRadius: 14 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Kunlik maqsad</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: 4 }}>
                {state.profile.dailyCalorieGoal} kkal
              </div>
            </div>
            <div style={{ background: 'var(--bg-surface-2)', padding: 14, borderRadius: 14 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Sof balans</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: 4 }}>
                {stats.totalIntakeCalories - stats.totalBurnedCalories} kkal
              </div>
            </div>
          </div>

          <div className="progress-track" style={{ height: 10, marginBottom: 18 }}>
            <div className="progress-fill" style={{ width: `${stats.caloriePercent}%` }} />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 180px',
              gap: 16,
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="workout-row">
                <span>Oqsil (Protein)</span>
                <strong style={{ color: 'var(--accent-text)' }}>{stats.totalProtein} g</strong>
              </div>
              <div className="workout-row">
                <span>Uglevodlar (Carbs)</span>
                <strong style={{ color: 'var(--info)' }}>{stats.totalCarbs} g</strong>
              </div>
              <div className="workout-row">
                <span>Yog‘lar (Fat)</span>
                <strong style={{ color: 'var(--warning)' }}>{stats.totalFat} g</strong>
              </div>
            </div>

            <div style={{ width: '100%', height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={66}
                    paddingAngle={4}
                  >
                    {macroChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 10,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <WaterTracker />
      </div>

      {/* Meal Logger + Calorie Calculator */}
      <div className="two-col-grid">
        {/* Meals Column */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Utensils size={18} style={{ color: 'var(--accent-text)' }} />
              Ovqat qo‘shish va ro‘yxat
            </h3>
            <span className="tag tag-accent">{state.meals.length} ta yozuv</span>
          </div>

          <form onSubmit={handleAddMeal} className="form-grid" style={{ marginBottom: 16 }}>
            <div className="form-field">
              <label className="form-label">Ovqat nomi</label>
              <input
                type="text"
                className="input"
                required
                placeholder="Masalan: Tovuq sho'rva"
                value={mealForm.name}
                onChange={(e) => setMealForm({ ...mealForm, name: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Vaqti / Turi</label>
              <select
                className="select"
                value={mealForm.category}
                onChange={(e) => setMealForm({ ...mealForm, category: e.target.value })}
              >
                {MEAL_CATEGORIES.filter((c) => c !== 'Barchasi').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Kaloriya (kkal)</label>
              <input
                type="number"
                className="input"
                required
                min="10"
                placeholder="350"
                value={mealForm.calories}
                onChange={(e) => setMealForm({ ...mealForm, calories: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Oqsil / Uglevod / Yog‘ (g)</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="number"
                  className="input"
                  min="0"
                  placeholder="O"
                  value={mealForm.protein}
                  onChange={(e) => setMealForm({ ...mealForm, protein: e.target.value })}
                />
                <input
                  type="number"
                  className="input"
                  min="0"
                  placeholder="U"
                  value={mealForm.carbs}
                  onChange={(e) => setMealForm({ ...mealForm, carbs: e.target.value })}
                />
                <input
                  type="number"
                  className="input"
                  min="0"
                  placeholder="Y"
                  value={mealForm.fat}
                  onChange={(e) => setMealForm({ ...mealForm, fat: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field full">
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <Plus size={16} /> Ovqatni qo‘shish
              </button>
            </div>
          </form>

          {/* Quick presets */}
          <div style={{ marginBottom: 14 }}>
            <div className="form-label" style={{ marginBottom: 8 }}>
              Tezkor qo‘shish:
            </div>
            <div className="pill-group">
              {QUICK_FOOD_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  className="pill-btn"
                  onClick={() => addMeal(preset)}
                >
                  + {preset.name} ({preset.calories})
                </button>
              ))}
            </div>
          </div>

          {/* Meal category filter */}
          <div className="pill-group" style={{ marginBottom: 14 }}>
            {MEAL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn ${selectedMealCat === cat ? 'active' : ''}`}
                onClick={() => setSelectedMealCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredMeals.length === 0 ? (
              <div
                style={{
                  padding: 20,
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-surface-2)',
                  borderRadius: 14,
                }}
              >
                Bu bo‘limda hozircha ovqat yozuvi yo‘q.
              </div>
            ) : (
              filteredMeals.map((meal) => (
                <div key={meal.id} className="workout-row">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{meal.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {meal.category} · {meal.time} · O: {meal.protein}g / U: {meal.carbs}g / Y:{' '}
                      {meal.fat}g
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                    <span className="tag tag-accent">{meal.calories} kkal</span>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteMeal(meal.id)}
                      aria-label={`${meal.name} o'chirish`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Calorie Calculator Column */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Calculator size={18} style={{ color: 'var(--accent-text)' }} />
              Kaloriya kalkulyatori (BMR & TDEE)
            </h3>
            <span className="tag tag-info">Mifflin-St Jeor</span>
          </div>

          <div className="form-grid" style={{ marginBottom: 18 }}>
            <div className="form-field">
              <label className="form-label">Jins</label>
              <select
                className="select"
                value={calc.gender}
                onChange={(e) => setCalc({ ...calc, gender: e.target.value })}
              >
                <option value="male">Erkak</option>
                <option value="female">Ayol</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Yosh</label>
              <input
                type="number"
                className="input"
                min="12"
                max="100"
                value={calc.age}
                onChange={(e) => setCalc({ ...calc, age: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Bo‘y (sm)</label>
              <input
                type="number"
                className="input"
                min="120"
                max="230"
                value={calc.heightCm}
                onChange={(e) => setCalc({ ...calc, heightCm: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Vazn (kg)</label>
              <input
                type="number"
                step="0.1"
                className="input"
                min="35"
                max="250"
                value={calc.weightKg}
                onChange={(e) => setCalc({ ...calc, weightKg: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <label className="form-label">Faollik darajasi</label>
              <select
                className="select"
                value={calc.activity}
                onChange={(e) => setCalc({ ...calc, activity: e.target.value })}
              >
                {Object.entries(ACTIVITY_MULTIPLIERS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field full">
              <label className="form-label">Asosiy maqsad</label>
              <select
                className="select"
                value={calc.goal}
                onChange={(e) => setCalc({ ...calc, goal: e.target.value })}
              >
                {Object.entries(GOAL_OFFSETS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-surface-2)',
              border: '1px solid var(--border-strong)',
              borderRadius: 16,
              padding: 18,
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Tavsiya etilgan kunlik kaloriya
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--accent-text)' }}>
                  {calcResult.targetCalories} kkal
                </div>
              </div>
              <Apple size={28} style={{ color: 'var(--accent-text)' }} />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 10,
                fontSize: '0.84rem',
                marginBottom: 12,
              }}
            >
              <div>
                Bazaviy metabolizm (BMR): <strong>{calcResult.bmr} kkal</strong>
              </div>
              <div>
                Kunlik sarf (TDEE): <strong>{calcResult.tdee} kkal</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="tag tag-accent">Oqsil: {calcResult.proteinGrams}g</span>
              <span className="tag tag-info">Uglevod: {calcResult.carbsGrams}g</span>
              <span className="tag tag-warning">Yog‘: {calcResult.fatGrams}g</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={applyCalculatedGoal}
          >
            Kunlik maqsad sifatida saqlash
          </button>
        </div>
      </div>
    </div>
  );
}
