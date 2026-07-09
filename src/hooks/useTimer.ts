import { useState, useRef, useCallback, useEffect } from 'react';

export type TimerPhase = 'idle' | 'study' | 'break';

interface TimerConfig {
  studyMinutes: number;
  breakMinutes: number;
}

interface TimerState {
  phase: TimerPhase;
  timeRemaining: number;
  totalTime: number;
  isRunning: boolean;
  studyCount: number;
  breakCount: number;
  config: TimerConfig;
}

export function useTimer(
  onComplete: (phase: TimerPhase) => void,
  onPhaseChange: (phase: TimerPhase) => void
) {
  const [state, setState] = useState<TimerState>({
    phase: 'idle',
    timeRemaining: 120 * 60,
    totalTime: 120 * 60,
    isRunning: false,
    studyCount: 0,
    breakCount: 0,
    config: { studyMinutes: 120, breakMinutes: 15 },
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const clearTimerInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    const current = stateRef.current;
    if (current.timeRemaining <= 1) {
      // Timer complete
      const completedPhase = current.phase;
      onComplete(completedPhase);

      // Auto-advance to next phase
      const nextPhase: TimerPhase = completedPhase === 'study' ? 'break' : 'study';
      const nextTotal =
        nextPhase === 'study'
          ? current.config.studyMinutes * 60
          : current.config.breakMinutes * 60;

      setState((prev) => ({
        ...prev,
        phase: nextPhase,
        timeRemaining: nextTotal,
        totalTime: nextTotal,
        isRunning: true,
        studyCount: nextPhase === 'study' ? prev.studyCount + 1 : prev.studyCount,
        breakCount: nextPhase === 'break' ? prev.breakCount + 1 : prev.breakCount,
      }));
      onPhaseChange(nextPhase);
    } else {
      setState((prev) => ({
        ...prev,
        timeRemaining: prev.timeRemaining - 1,
      }));
    }
  }, [onComplete, onPhaseChange]);

  const start = useCallback(() => {
    clearTimerInterval();
    const current = stateRef.current;

    if (current.phase === 'idle') {
      const firstPhase: TimerPhase = 'study';
      const total = current.config.studyMinutes * 60;
      setState((prev) => ({
        ...prev,
        phase: firstPhase,
        timeRemaining: total,
        totalTime: total,
        isRunning: true,
        studyCount: 1,
      }));
      onPhaseChange(firstPhase);
    } else {
      setState((prev) => ({ ...prev, isRunning: true }));
    }

    intervalRef.current = setInterval(tick, 1000);
  }, [clearTimerInterval, tick, onPhaseChange]);

  const pause = useCallback(() => {
    clearTimerInterval();
    setState((prev) => ({ ...prev, isRunning: false }));
  }, [clearTimerInterval]);

  const reset = useCallback(() => {
    clearTimerInterval();
    const total = stateRef.current.config.studyMinutes * 60;
    setState((prev) => ({
      ...prev,
      phase: 'idle',
      timeRemaining: total,
      totalTime: total,
      isRunning: false,
      studyCount: 0,
      breakCount: 0,
    }));
  }, [clearTimerInterval]);

  const skipPhase = useCallback(() => {
    clearTimerInterval();
    const current = stateRef.current;
    const nextPhase: TimerPhase = current.phase === 'study' ? 'break' : 'study';
    const nextTotal =
      nextPhase === 'study'
        ? current.config.studyMinutes * 60
        : current.config.breakMinutes * 60;

    setState((prev) => ({
      ...prev,
      phase: nextPhase,
      timeRemaining: nextTotal,
      totalTime: nextTotal,
      isRunning: true,
      studyCount: nextPhase === 'study' ? prev.studyCount + 1 : prev.studyCount,
      breakCount: nextPhase === 'break' ? prev.breakCount + 1 : prev.breakCount,
    }));
    onPhaseChange(nextPhase);

    intervalRef.current = setInterval(tick, 1000);
  }, [clearTimerInterval, tick, onPhaseChange]);

  const updateConfig = useCallback(
    (newConfig: TimerConfig) => {
      const total = newConfig.studyMinutes * 60;
      setState((prev) => ({
        ...prev,
        config: newConfig,
        timeRemaining: prev.phase === 'idle' ? total : prev.timeRemaining,
        totalTime: prev.phase === 'idle' ? total : prev.totalTime,
      }));
    },
    []
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimerInterval();
  }, [clearTimerInterval]);

  const progress =
    state.totalTime > 0 ? (state.timeRemaining / state.totalTime) * 100 : 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return {
    ...state,
    progress,
    formattedTime: formatTime(state.timeRemaining),
    start,
    pause,
    reset,
    skipPhase,
    updateConfig,
  };
}
