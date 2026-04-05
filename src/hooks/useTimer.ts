import { useState, useEffect, useRef, useCallback } from 'react';

type TimerState = 'idle' | 'running' | 'paused' | 'finished';

interface UseTimerOptions {
  durationSeconds: number;
  onFinish?: () => void;
}

interface UseTimerReturn {
  state: TimerState;
  timeRemaining: number; // seconds
  totalDuration: number;
  progress: number; // 0-1
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: (newDuration?: number) => void;
  setDuration: (seconds: number) => void;
  formattedTime: string; // "MM:SS"
}

export function useTimer(options: UseTimerOptions): UseTimerReturn {
  const { durationSeconds: initialDuration, onFinish } = options;

  const [state, setState] = useState<TimerState>('idle');
  const [timeRemaining, setTimeRemaining] = useState(initialDuration);
  const [totalDuration, setTotalDuration] = useState(initialDuration);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    setTimeRemaining((prev) => {
      if (prev <= 1) {
        clearTimer();
        setState('finished');
        onFinishRef.current?.();
        return 0;
      }
      return prev - 1;
    });
  }, [clearTimer]);

  const start = useCallback(() => {
    clearTimer();
    setState('running');
    intervalRef.current = setInterval(tick, 1000);
  }, [clearTimer, tick]);

  const pause = useCallback(() => {
    clearTimer();
    setState('paused');
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (timeRemaining <= 0) return;
    setState('running');
    intervalRef.current = setInterval(tick, 1000);
  }, [tick, timeRemaining]);

  const reset = useCallback((newDuration?: number) => {
    clearTimer();
    const dur = newDuration ?? initialDuration;
    setTotalDuration(dur);
    setTimeRemaining(dur);
    setState('idle');
  }, [clearTimer, initialDuration]);

  const setDuration = useCallback((seconds: number) => {
    const wasRunning = state === 'running';
    clearTimer();
    setTotalDuration(seconds);
    setTimeRemaining(seconds);
    setState(wasRunning ? 'idle' : 'idle');
  }, [clearTimer, state]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const progress = totalDuration > 0 ? (totalDuration - timeRemaining) / totalDuration : 0;
  const mins = Math.floor(timeRemaining / 60);
  const secs = timeRemaining % 60;
  const formattedTime = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  return {
    state,
    timeRemaining,
    totalDuration,
    progress,
    start,
    pause,
    resume,
    reset,
    setDuration,
    formattedTime,
  };
}
