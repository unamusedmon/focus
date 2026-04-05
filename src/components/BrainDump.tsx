import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../store/useTaskStore';

export default function BrainDump() {
  const addBrainDump = useTaskStore((s) => s.addBrainDump);
  const brainDumps = useTaskStore((s) => s.brainDumps);
  const importDumpToTask = useTaskStore((s) => s.importDumpToTask);
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    addBrainDump(trimmed);
    setText('');
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">brain dump</h2>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          throw everything here. sort it later.
        </p>
      </div>

      {/* Quick capture */}
      <form onSubmit={handleSubmit} className="mb-6">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="what's in your head right now..."
          rows={3}
          className="w-full px-4 py-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition-shadow"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="mt-2 px-5 py-2.5 bg-[var(--color-accent)] text-[var(--color-bg)] font-medium rounded-[var(--radius-md)] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--color-accent-hover)] transition-colors"
        >
          dump it
        </button>
      </form>

      {/* Dumps list */}
      <div className="space-y-2">
        <AnimatePresence>
          {brainDumps.map((dump) => (
            <motion.div
              key={dump.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="group flex items-start gap-3 p-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]"
            >
              <p className="flex-1 text-sm text-[var(--color-text-secondary)] break-words">
                {dump.text}
              </p>
              <button
                onClick={() => importDumpToTask(dump.id)}
                className="opacity-0 group-hover:opacity-100 text-[var(--color-accent)] text-xs shrink-0 px-2 py-1 rounded hover:bg-[var(--color-accent-soft)] transition-all"
              >
                → task
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {brainDumps.length === 0 && (
          <p className="text-[var(--color-text-muted)] text-sm text-center py-8">
            empty. that's fine.
          </p>
        )}
      </div>
    </div>
  );
}
