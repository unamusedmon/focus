import { useState } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { useSettingsStore } from '../store/useSettingsStore';

export default function EmergencyMode() {
  const tasks = useTaskStore((s) => s.visibleTasks);
  const updateTask = useTaskStore((s) => s.updateTask);
  const maxSteps = useSettingsStore((s) => s.settings.emergencyMode.maxMicroSteps);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [newStep, setNewStep] = useState('');

  const activeTask = tasks.find((t) => t.id === activeTaskId);

  const addMicroStep = () => {
    if (!activeTaskId || !newStep.trim()) return;
    const task = tasks.find((t) => t.id === activeTaskId);
    if (!task) return;
    const steps = [...task.microSteps, newStep.trim()];
    updateTask(activeTaskId, { microSteps: steps, brokenDown: true });
    setNewStep('');
  };

  const removeMicroStep = (taskId: string, index: number) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const steps = task.microSteps.filter((_, i) => i !== index);
    updateTask(taskId, { microSteps: steps });
  };

  const suggestBreakdown = (taskText: string): string[] => {
    // Simple heuristic breakdown — in production, could use AI
    const lower = taskText.toLowerCase();
    if (lower.includes('write') || lower.includes('essay') || lower.includes('report')) {
      return ['open the document', 'write one sentence', 'write one more sentence', 'review what you wrote'];
    }
    if (lower.includes('clean') || lower.includes('tidy')) {
      return ['pick up 3 things', 'put them away', 'wipe one surface'];
    }
    if (lower.includes('email') || lower.includes('message')) {
      return ['open the email/app', 'write the first line', 'hit send'];
    }
    if (lower.includes('read') || lower.includes('study')) {
      return ['open the material', 'read one paragraph', 'summarize it in your head'];
    }
    return ['open/start the thing', 'do 2 minutes of it', 'check if you can continue'];
  };

  const autoBreakdown = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const steps = suggestBreakdown(task.text).slice(0, maxSteps);
    updateTask(taskId, { microSteps: steps, brokenDown: true });
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">emergency mode</h2>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          paralyzed? what's the smallest next step?
        </p>
      </div>

      {/* Pick a task */}
      {!activeTaskId ? (
        <div className="space-y-2">
          {tasks.length === 0 && (
            <p className="text-[var(--color-text-muted)] text-sm text-center py-8">
              no tasks right now. you're good.
            </p>
          )}
          {tasks.map((task) => (
            <button
              key={task.id}
              onClick={() => setActiveTaskId(task.id)}
              className="w-full text-left p-4 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)] hover:bg-[var(--color-bg-subtle)] transition-colors"
            >
              <p className="text-[var(--color-text-primary)]">{task.text}</p>
              {task.brokenDown && (
                <p className="text-xs text-[var(--color-accent)] mt-1">
                  {task.microSteps.length} micro-steps
                </p>
              )}
            </button>
          ))}
        </div>
      ) : activeTask ? (
        <div>
          {/* Active task */}
          <button
            onClick={() => setActiveTaskId(null)}
            className="text-xs text-[var(--color-text-muted)] mb-3 hover:text-[var(--color-text-secondary)] transition-colors"
          >
            ← back
          </button>
          <h3 className="text-lg font-medium mb-4">{activeTask.text}</h3>

          {/* Auto breakdown button */}
          {!activeTask.brokenDown && (
            <button
              onClick={() => autoBreakdown(activeTask.id)}
              className="w-full mb-4 p-3 bg-[var(--color-accent-soft)] text-[var(--color-accent)] rounded-[var(--radius-md)] text-sm font-medium hover:opacity-80 transition-colors"
            >
              ⚡ break it down for me
            </button>
          )}

          {/* Micro steps */}
          {activeTask.microSteps.length > 0 && (
            <div className="space-y-2 mb-4">
              {activeTask.microSteps.map((step, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]"
                >
                  <span className="text-[var(--color-accent)] text-sm font-mono shrink-0">
                    {i + 1}.
                  </span>
                  <span className="flex-1 text-sm text-[var(--color-text-secondary)]">{step}</span>
                  <button
                    onClick={() => removeMicroStep(activeTask.id, i)}
                    className="text-[var(--color-text-muted)] text-xs hover:text-[var(--color-danger)] transition-colors shrink-0"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add manual step */}
          <div className="flex gap-2 mt-3">
            <input
              type="text"
              value={newStep}
              onChange={(e) => setNewStep(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addMicroStep()}
              placeholder="add a tiny step..."
              className="flex-1 px-3 py-2 bg-[var(--color-bg-elevated)] rounded-[var(--radius-sm)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            />
            <button
              onClick={addMicroStep}
              disabled={!newStep.trim()}
              className="px-4 py-2 bg-[var(--color-accent)] text-[var(--color-bg)] text-sm rounded-[var(--radius-sm)] disabled:opacity-30 transition-colors"
            >
              +
            </button>
          </div>

          <p className="text-[var(--color-text-muted)] text-xs mt-4 text-center">
            just do step 1. that's it.
          </p>
        </div>
      ) : null}
    </div>
  );
}
