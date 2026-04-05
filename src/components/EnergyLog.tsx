import { useTaskStore } from '../store/useTaskStore';

const energyEmoji = ['😫', '😕', '😐', '🙂', '⚡'];
const energyLabel = ['exhausted', 'low', 'meh', 'okay', 'wired'];

export default function EnergyLog() {
  const addEnergy = useTaskStore((s) => s.addEnergy);
  const todayEnergy = useTaskStore((s) => s.todayEnergy);

  const handleSelect = (value: number) => {
    addEnergy(value);
  };

  return (
    <div className="px-4 py-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-[var(--color-text-secondary)]">energy right now</h3>
        {todayEnergy && (
          <span className="text-xs text-[var(--color-text-muted)]">
            earlier: {energyEmoji[todayEnergy - 1]} {energyLabel[todayEnergy - 1]}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {energyEmoji.map((emoji, i) => {
          const value = i + 1;
          return (
            <button
              key={value}
              onClick={() => handleSelect(value)}
              className={`flex flex-col items-center gap-1 p-3 rounded-[var(--radius-md)] transition-all flex-1 ${
                todayEnergy === value
                  ? 'bg-[var(--color-accent-soft)] scale-105'
                  : 'bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-subtle)]'
              }`}
            >
              <span className="text-2xl">{emoji}</span>
              <span className="text-[10px] text-[var(--color-text-muted)]">{energyLabel[i]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
