import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTimer } from '../hooks/useTimer';
import { useSettingsStore } from '../store/useSettingsStore';

const presets = [
  { label: '5', seconds: 300 },
  { label: '15', seconds: 900 },
  { label: '25', seconds: 1500 },
  { label: '50', seconds: 3000 },
];

// Circumference for the circular progress
const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function Timer() {
  const focusMinutes = useSettingsStore((s) => s.settings.timerDefaults.focusMinutes);

  const handleFinish = useCallback(() => {
    // Gentle notification feel — no alarm
    if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
  }, []);

  const {
    state,
    totalDuration,
    progress,
    start,
    pause,
    resume,
    reset,
    setDuration,
    formattedTime,
  } = useTimer({
    durationSeconds: focusMinutes * 60,
    onFinish: handleFinish,
  });

  const offset = CIRCUMFERENCE * (1 - progress);

  const handlePreset = (seconds: number) => {
    setDuration(seconds);
  };

  return (
    <div className="flex flex-col items-center py-6">
      {/* Circular timer */}
      <div className="relative w-52 h-52 mb-6">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
          {/* Track */}
          <circle
            cx="100"
            cy="100"
            r={RADIUS}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="4"
          />
          {/* Progress */}
          <motion.circle
            cx="100"
            cy="100"
            r={RADIUS}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </svg>
        {/* Time display in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-light tracking-wider font-mono">{formattedTime}</span>
          <span className="text-xs text-[var(--color-text-muted)] mt-1 capitalize">
            {state === 'idle' ? 'ready' : state}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-5">
        {state === 'idle' && (
          <button
            onClick={start}
            className="px-8 py-3 bg-[var(--color-accent)] text-[var(--color-bg)] font-medium rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors"
          >
            start
          </button>
        )}
        {state === 'running' && (
          <button
            onClick={pause}
            className="px-8 py-3 bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] font-medium rounded-[var(--radius-lg)] border border-[var(--color-border)] hover:border-[var(--color-border-focus)] transition-colors"
          >
            pause
          </button>
        )}
        {state === 'paused' && (
          <button
            onClick={resume}
            className="px-8 py-3 bg-[var(--color-accent)] text-[var(--color-bg)] font-medium rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors"
          >
            resume
          </button>
        )}
        {state === 'finished' && (
          <button
            onClick={() => reset()}
            className="px-8 py-3 bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium rounded-[var(--radius-lg)] hover:opacity-80 transition-colors"
          >
            done — nice work
          </button>
        )}
      </div>

      {/* Presets */}
      <div className="flex items-center gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            onClick={() => handlePreset(p.seconds)}
            className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
              totalDuration === p.seconds
                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                : 'bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            {p.label}m
          </button>
        ))}
      </div>
    </div>
  );
}
