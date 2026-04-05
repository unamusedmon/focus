import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface PanicButtonProps {
  active: boolean;
  onToggle: () => void;
}

export default function PanicButton({ active, onToggle }: PanicButtonProps) {
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathCount, setBreathCount] = useState(0);

  useEffect(() => {
    if (!active) return;

    // Breathing cycle: 4s inhale, 4s hold, 4s exhale
    const phaseDuration = 4000;
    const interval = setInterval(() => {
      setBreathPhase((prev) => {
        if (prev === 'inhale') return 'hold';
        if (prev === 'hold') return 'exhale';
        return 'inhale';
      });
      if (breathPhase === 'exhale') {
        setBreathCount((c) => c + 1);
      }
    }, phaseDuration);

    return () => clearInterval(interval);
  }, [active, breathPhase]);

  if (!active) return null;

  const circleScale = breathPhase === 'inhale' ? 1.3 : breathPhase === 'hold' ? 1.3 : 0.8;
  const breathLabel = breathPhase === 'inhale' ? 'breathe in' : breathPhase === 'hold' ? 'hold' : 'breathe out';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--color-bg)]"
    >
      {/* Breathing circle */}
      <motion.div
        animate={{ scale: circleScale }}
        transition={{ duration: 4, ease: 'easeInOut' }}
        className="w-40 h-40 rounded-full border-2 border-[var(--color-teal)] flex items-center justify-center mb-8"
      >
        <span className="text-[var(--color-teal)] text-lg font-medium">{breathLabel}</span>
      </motion.div>

      <p className="text-[var(--color-text-muted)] text-sm mb-2">
        {breathCount > 0 && `cycle ${breathCount}`}
      </p>
      <p className="text-[var(--color-text-muted)] text-xs mb-8 text-center px-8">
        just breathe. nothing else matters right now.
      </p>

      {/* Emergency mode shortcut */}
      <button
        onClick={onToggle}
        className="px-6 py-3 bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] rounded-[var(--radius-md)] text-sm border border-[var(--color-border)] hover:border-[var(--color-border-focus)] transition-colors mb-3"
      >
        i'm okay now
      </button>
    </motion.div>
  );
}
