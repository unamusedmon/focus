import { motion } from 'framer-motion';
import { useTaskStore } from '../store/useTaskStore';

interface TaskItemProps {
  id: string;
  text: string;
  priority: 'high' | 'medium' | 'low';
  interest: number;
  index: number;
}

const priorityColors: Record<string, string> = {
  high: 'border-l-[var(--color-accent)]',
  medium: 'border-l-[var(--color-teal)]',
  low: 'border-l-[var(--color-text-muted)]',
};

export default function TaskItem({ id, text, priority, interest, index }: TaskItemProps) {
  const completeTask = useTaskStore((s) => s.completeTask);
  const dismissTask = useTaskStore((s) => s.dismissTask);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -20, scale: 0.95 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      className={`group flex items-start gap-3 p-4 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)] border-l-4 ${priorityColors[priority]}`}
    >
      {/* Complete button — circle */}
      <button
        onClick={() => completeTask(id)}
        className="mt-0.5 w-6 h-6 rounded-full border-2 border-[var(--color-border-focus)] flex items-center justify-center hover:border-[var(--color-success)] hover:bg-[var(--color-success-soft)] transition-colors shrink-0"
        aria-label="Complete task"
      >
        <span className="text-[var(--color-success)] opacity-0 group-hover:opacity-100 transition-opacity text-sm">✓</span>
      </button>

      {/* Task text */}
      <div className="flex-1 min-w-0">
        <p className="text-[var(--color-text-primary)] leading-relaxed break-words">{text}</p>
        <div className="flex items-center gap-2 mt-1.5">
          {/* Interest dots */}
          <div className="flex items-center gap-0.5" title={`Interest: ${interest}/5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className={`w-1.5 h-1.5 rounded-full ${
                  n <= interest ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border)]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Dismiss button — appears on hover/touch */}
      <button
        onClick={() => dismissTask(id)}
        className="opacity-0 group-hover:opacity-100 text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-all text-xs px-2 py-1 rounded shrink-0"
        aria-label="Dismiss task"
      >
        later
      </button>
    </motion.div>
  );
}
