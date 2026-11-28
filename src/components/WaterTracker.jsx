import { Droplets, Minus, Plus, RotateCcw } from 'lucide-react';
import { useSmartFit } from '../context/useSmartFit';

export default function WaterTracker() {
  const { state, stats, addWater, resetWater } = useSmartFit();

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          <Droplets size={18} style={{ color: 'var(--info)' }} />
          Suv ichish hisoblagichi
        </h3>
        <span className="tag tag-info">{stats.waterPercent}%</span>
      </div>

      <div className="water-visual">
        <div className="water-wave" style={{ height: `${stats.waterPercent}%` }} />
        <div className="water-text">
          <div style={{ fontSize: '1.45rem', fontWeight: 800 }}>
            {(state.waterMl / 1000).toFixed(2)} L
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Maqsad: {(state.profile.dailyWaterGoalMl / 1000).toFixed(2)} L ({state.waterMl} ml)
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          style={{ flex: 1 }}
          onClick={() => addWater(250)}
        >
          <Plus size={15} /> 250 ml
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ flex: 1 }}
          onClick={() => addWater(500)}
        >
          <Plus size={15} /> 500 ml
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => addWater(-250)}
          title="250 ml kamaytirish"
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={resetWater}
          title="Nollash"
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </div>
  );
}
