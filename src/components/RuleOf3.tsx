import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../store/useTaskStore';
import TaskItem from './TaskItem';

export default function RuleOf3() {
  const tasks = useTaskStore((s) => s.visibleTasks);
  const addTask = useTaskStore((s) => s.addTask);
  const [quickAdd, setQuickAdd] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const text = quickAdd.trim();
    if (!text) return;
    addTask(text);
    setQuickAdd('');
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">what now?</h2>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          {tasks.length === 0
            ? 'nothing on your plate. add something or enjoy the void.'
            : tasks.length < 3
            ? `${3 - tasks.length} more slot${3 - tasks.length > 1 ? 's' : ''} available`
            : 'full. finish one to unlock the next.'}
        </p>
      </div>

      {/* Task list — max 3 */}
      <div className="space-y-3 mb-6">
        <AnimatePresence mode="popLayout">
          {tasks.map((task, i) => (
            <TaskItem
              key={task.id}
              id={task.id}
              text={task.text}
              priority={task.priority}
              interest={task.interest}
              index={i}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Quick add */}
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={quickAdd}
          onChange={(e) => setQuickAdd(e.target.value)}
          placeholder="add a task..."
          className="flex-1 px-4 py-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition-shadow"
        />
        <button
          type="submit"
          disabled={!quickAdd.trim() || tasks.length >= 3}
          className="px-5 py-3 bg-[var(--color-accent)] text-[var(--color-bg)] font-medium rounded-[var(--radius-md)] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--color-accent-hover)] transition-colors"
        >
          add
        </button>
      </form>

      {tasks.length >= 3 && (
        <p className="text-[var(--color-text-muted)] text-xs mt-2 text-center">
          complete or dismiss a task to add more
        </p>
      )}
    </div>
  );
}
