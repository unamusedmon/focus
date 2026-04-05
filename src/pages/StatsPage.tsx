import { useEffect, useState } from 'react';
import { db } from '../db/dexie';

export default function StatsPage() {
  const [completedCount, setCompletedCount] = useState(0);
  const [dismissedCount, setDismissedCount] = useState(0);
  const [weekCompleted, setWeekCompleted] = useState(0);
  const [avgEnergy, setAvgEnergy] = useState<number | null>(null);
  const [totalDumps, setTotalDumps] = useState(0);

  useEffect(() => {
    async function loadStats() {
      const allTasks = await db.tasks.toArray();
      const completed = allTasks.filter((t) => t.completedAt !== null);
      const dismissed = allTasks.filter((t) => t.dismissedAt !== null);

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekCompleted = completed.filter((t) => t.completedAt && new Date(t.completedAt) >= weekAgo);

      const energyEntries = await db.energyLog.toArray();
      const avg = energyEntries.length > 0
        ? energyEntries.reduce((sum, e) => sum + e.value, 0) / energyEntries.length
        : null;

      const dumps = await db.brainDumps.toArray();

      setCompletedCount(completed.length);
      setDismissedCount(dismissed.length);
      setWeekCompleted(weekCompleted.length);
      setAvgEnergy(avg ? Math.round(avg * 10) / 10 : null);
      setTotalDumps(dumps.length);
    }
    loadStats();
  }, []);

  const energyEmoji = ['😫', '😕', '😐', '🙂', '⚡'];

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">how you're doing</h2>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          no judgment. just numbers.
        </p>
      </div>

      <div className="space-y-3">
        {/* This week */}
        <div className="p-4 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]">
          <p className="text-[var(--color-text-muted)] text-xs mb-1">this week</p>
          <p className="text-3xl font-light text-[var(--color-accent)]">
            {weekCompleted}
          </p>
          <p className="text-[var(--color-text-muted)] text-xs mt-1">
            things you finished
          </p>
        </div>

        {/* All time */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]">
            <p className="text-[var(--color-text-muted)] text-xs mb-1">all time completed</p>
            <p className="text-2xl font-light text-[var(--color-success)]">{completedCount}</p>
          </div>
          <div className="p-4 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]">
            <p className="text-[var(--color-text-muted)] text-xs mb-1">dismissed</p>
            <p className="text-2xl font-light text-[var(--color-text-muted)]">{dismissedCount}</p>
            <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
              that's fine. not everything matters.
            </p>
          </div>
        </div>

        {/* Energy */}
        {avgEnergy && (
          <div className="p-4 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]">
            <p className="text-[var(--color-text-muted)] text-xs mb-1">avg energy</p>
            <p className="text-2xl font-light">
              {energyEmoji[Math.round(avgEnergy) - 1] ?? '—'} {avgEnergy}
              <span className="text-[var(--color-text-muted)] text-sm">/5</span>
            </p>
          </div>
        )}

        {/* Brain dumps */}
        <div className="p-4 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]">
          <p className="text-[var(--color-text-muted)] text-xs mb-1">brain dumps captured</p>
          <p className="text-2xl font-light text-[var(--color-teal)]">{totalDumps}</p>
          <p className="text-[var(--color-text-muted)] text-xs mt-1">
            thoughts you got out of your head
          </p>
        </div>
      </div>

      {/* Reassurance */}
      <div className="mt-8 p-4 bg-[var(--color-success-soft)] rounded-[var(--radius-md)] text-center">
        <p className="text-[var(--color-success)] text-sm">
          {completedCount === 0
            ? "you're here. that counts for something."
            : completedCount < 5
            ? "small numbers. still progress."
            : completedCount < 20
            ? "you're getting things done. more than you think."
            : "look at that. you've been busy."}
        </p>
      </div>
    </div>
  );
}
