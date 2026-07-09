import { useState } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Settings, Check } from 'lucide-react';
import type { TimerPhase } from '@/hooks/useTimer';

interface TimerCardProps {
  phase: TimerPhase;
  formattedTime: string;
  progress: number;
  isRunning: boolean;
  studyMinutes: number;
  breakMinutes: number;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  onUpdateConfig: (config: { studyMinutes: number; breakMinutes: number }) => void;
}

const RADIUS = 130;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function TimerCard({
  phase,
  formattedTime,
  progress,
  isRunning,
  studyMinutes,
  breakMinutes,
  onStart,
  onPause,
  onReset,
  onSkip,
  onUpdateConfig,
}: TimerCardProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [studyInput, setStudyInput] = useState(studyMinutes);
  const [breakInput, setBreakInput] = useState(breakMinutes);

  const progressOffset = CIRCUMFERENCE - (progress / 100) * CIRCUMFERENCE;

  const phaseLabel = phase === 'idle' ? 'Ready to Study' : phase === 'study' ? 'Study Time' : 'Break Time';
  const phaseColor = phase === 'break' ? '#ff6b35' : '#333333';
  const isFlashing = progress <= 1 && progress > 0 && isRunning;

  const handleApplySettings = () => {
    onUpdateConfig({ studyMinutes: studyInput, breakMinutes: breakInput });
    setShowSettings(false);
  };

  return (
    <div className={`bg-white rounded-3xl border border-[#e5e5e5] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-8 md:p-12 ${isFlashing ? 'animate-flash' : ''}`}>
      {/* Timer Ring */}
      <div className="flex flex-col items-center">
        <div className="relative" style={{ width: 280, height: 280 }}>
          <svg
            viewBox="0 0 300 300"
            className="w-full h-full -rotate-90"
          >
            {/* Track */}
            <circle
              cx="150"
              cy="150"
              r={RADIUS}
              fill="none"
              stroke="#e5e5e5"
              strokeWidth={12}
            />
            {/* Progress */}
            <circle
              cx="150"
              cy="150"
              r={RADIUS}
              fill="none"
              stroke={phaseColor}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={progressOffset}
              style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[80px] font-bold leading-none text-[#333333] tracking-tight">
              {formattedTime}
            </span>
            <span className="text-base text-[#666666] mt-2">{phaseLabel}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 mt-8">
          {isRunning ? (
            <button
              onClick={onPause}
              className="flex items-center gap-2 bg-[#333333] text-white rounded-lg px-8 py-3 text-base font-medium hover:bg-black transition-all duration-200 hover:-translate-y-0.5"
            >
              <Pause className="w-5 h-5" />
              Pause
            </button>
          ) : (
            <button
              onClick={onStart}
              className="flex items-center gap-2 bg-[#333333] text-white rounded-lg px-8 py-3 text-base font-medium hover:bg-black transition-all duration-200 hover:-translate-y-0.5"
            >
              <Play className="w-5 h-5" />
              {phase === 'idle' ? 'Start' : 'Resume'}
            </button>
          )}

          <button
            onClick={onReset}
            className="flex items-center gap-2 bg-[#f6f6f6] text-[#333333] border border-[#e5e5e5] rounded-lg px-8 py-3 text-base font-medium hover:bg-[#e5e5e5] transition-all duration-200"
          >
            <RotateCcw className="w-5 h-5" />
            Reset
          </button>

          <button
            onClick={onSkip}
            className="w-11 h-11 flex items-center justify-center border border-[#e5e5e5] rounded-lg hover:bg-[#f6f6f6] transition-all duration-200"
            title="Skip Phase"
          >
            <SkipForward className="w-5 h-5 text-[#333333]" />
          </button>
        </div>

        {/* Settings Toggle */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="flex items-center gap-2 mt-6 text-sm text-[#666666] hover:text-[#333333] transition-colors underline-offset-2 hover:underline"
        >
          <Settings className="w-4 h-4" />
          {showSettings ? 'Hide Settings' : 'Settings'}
        </button>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-4 p-6 bg-[#f6f6f6] rounded-2xl w-full max-w-sm animate-fade-in">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#333333] mb-2">Study</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={300}
                    value={studyInput}
                    onChange={(e) => setStudyInput(Math.max(1, Math.min(300, Number(e.target.value))))}
                    className="w-full bg-white border border-[#e5e5e5] rounded-lg px-4 py-2.5 text-base text-[#333333] focus:border-[#333333] focus:outline-none transition-colors"
                  />
                  <span className="text-sm text-[#666666] whitespace-nowrap">min</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#333333] mb-2">Break</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={breakInput}
                    onChange={(e) => setBreakInput(Math.max(1, Math.min(60, Number(e.target.value))))}
                    className="w-full bg-white border border-[#e5e5e5] rounded-lg px-4 py-2.5 text-base text-[#333333] focus:border-[#333333] focus:outline-none transition-colors"
                  />
                  <span className="text-sm text-[#666666] whitespace-nowrap">min</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleApplySettings}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-[#333333] text-white rounded-lg px-6 py-2.5 text-sm font-medium hover:bg-black transition-colors"
            >
              <Check className="w-4 h-4" />
              Apply
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
