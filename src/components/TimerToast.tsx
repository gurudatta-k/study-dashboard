import { useEffect, useState } from 'react';
import { CheckCircle, Coffee } from 'lucide-react';
import type { TimerPhase } from '@/hooks/useTimer';

interface TimerToastProps {
  phase: TimerPhase;
  visible: boolean;
  onHide: () => void;
}

export default function TimerToast({ phase, visible, onHide }: TimerToastProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (visible) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(onHide, 300); // Wait for animation
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [visible, onHide]);

  if (!visible && !show) return null;

  const isStudyComplete = phase === 'break';
  const message = isStudyComplete
    ? 'Study time complete! Take a break.'
    : 'Break over! Back to study.';
  const Icon = isStudyComplete ? CheckCircle : Coffee;

  return (
    <div
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-[900] animate-slide-down transition-all duration-300 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}
    >
      <div className="bg-[#333333] text-white px-6 py-4 rounded-xl flex items-center gap-3 shadow-lg">
        <Icon className="w-5 h-5 flex-shrink-0" />
        <span className="text-sm font-medium">{message}</span>
      </div>
    </div>
  );
}
