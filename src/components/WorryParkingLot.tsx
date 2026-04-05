import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../store/useTaskStore';

export default function WorryParkingLot() {
  const worries = useTaskStore((s) => s.worries);
  const addWorry = useTaskStore((s) => s.addWorry);
  const dismissWorry = useTaskStore((s) => s.dismissWorry);
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    addWorry(trimmed);
    setText('');
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">worry parking lot</h2>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          park it here so it stops bugging you. you can deal with it later or never.
        </p>
      </div>

      {/* Add worry */}
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="what's bothering you..."
            className="flex-1 px-4 py-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)] transition-shadow"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="px-5 py-3 bg-[var(--color-teal)] text-[var(--color-bg)] font-medium rounded-[var(--radius-md)] disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 transition-colors"
          >
            park it
          </button>
        </div>
      </form>

      {/* Worries list */}
      <div className="space-y-2">
        <AnimatePresence>
          {worries.map((worry, i) => (
            <motion.div
              key={worry.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, delay: i * 0.03 }}
              className="group flex items-start gap-3 p-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]"
            >
              <span className="text-[var(--color-teal)] mt-0.5 shrink-0">☁</span>
              <p className="flex-1 text-sm text-[var(--color-text-secondary)]">{worry.text}</p>
              <button
                onClick={() => dismissWorry(worry.id)}
                className="opacity-0 group-hover:opacity-100 text-[var(--color-text-muted)] text-xs shrink-0 px-2 py-1 rounded hover:bg-[var(--color-bg-subtle)] transition-all"
              >
                let go
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {worries.length === 0 && (
          <p className="text-[var(--color-text-muted)] text-sm text-center py-8">
            clear mind. nice.
          </p>
        )}
      </div>
    </div>
  );
}
