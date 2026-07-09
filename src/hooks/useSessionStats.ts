import { useState, useCallback, useRef } from 'react';

export interface SessionStats {
  totalStudySeconds: number;
  totalBreakSeconds: number;
  breaksTaken: number;
  studySessions: number;
  awayAlerts: number;
  focusScore: number;
}

export function useSessionStats() {
  const [stats, setStats] = useState<SessionStats>({
    totalStudySeconds: 0,
    totalBreakSeconds: 0,
    breaksTaken: 0,
    studySessions: 0,
    awayAlerts: 0,
    focusScore: 0,
  });

  const studyStartRef = useRef<number | null>(null);
  const breakStartRef = useRef<number | null>(null);

  const startStudy = useCallback(() => {
    studyStartRef.current = Date.now();
    setStats((prev) => ({
      ...prev,
      studySessions: prev.studySessions + 1,
    }));
  }, []);

  const endStudy = useCallback(() => {
    if (studyStartRef.current) {
      const elapsed = Math.floor((Date.now() - studyStartRef.current) / 1000);
      setStats((prev) => ({
        ...prev,
        totalStudySeconds: prev.totalStudySeconds + elapsed,
      }));
      studyStartRef.current = null;
    }
  }, []);

  const startBreak = useCallback(() => {
    breakStartRef.current = Date.now();
    setStats((prev) => ({
      ...prev,
      breaksTaken: prev.breaksTaken + 1,
    }));
  }, []);

  const endBreak = useCallback(() => {
    if (breakStartRef.current) {
      const elapsed = Math.floor((Date.now() - breakStartRef.current) / 1000);
      setStats((prev) => ({
        ...prev,
        totalBreakSeconds: prev.totalBreakSeconds + elapsed,
      }));
      breakStartRef.current = null;
    }
  }, []);

  const incrementAwayAlert = useCallback(() => {
    setStats((prev) => ({
      ...prev,
      awayAlerts: prev.awayAlerts + 1,
    }));
  }, []);

  const calculateFocusScore = useCallback(() => {
    setStats((prev) => {
      const totalTime = prev.totalStudySeconds + prev.totalBreakSeconds;
      if (totalTime === 0) return { ...prev, focusScore: 0 };
      const awayPenalty = Math.min(prev.awayAlerts * 5, 50);
      const studyRatio = (prev.totalStudySeconds / totalTime) * 100;
      const score = Math.max(0, Math.round(studyRatio - awayPenalty));
      return { ...prev, focusScore: score };
    });
  }, []);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  return {
    stats,
    startStudy,
    endStudy,
    startBreak,
    endBreak,
    incrementAwayAlert,
    calculateFocusScore,
    formatDuration,
  };
}
