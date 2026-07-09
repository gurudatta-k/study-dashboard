import { useState, useCallback, useEffect } from 'react';
import { Flame } from 'lucide-react';
import { useTimer } from '@/hooks/useTimer';
import { useFaceDetection } from '@/hooks/useFaceDetection';
import { useScreenRecording } from '@/hooks/useScreenRecording';
import { useSessionStats } from '@/hooks/useSessionStats';
import { useNotificationSounds } from '@/hooks/useNotificationSounds';
import TimerCard from '@/components/TimerCard';
import CameraMonitor from '@/components/CameraMonitor';
import ScreenRecordingCard from '@/components/ScreenRecordingCard';
import SessionStats from '@/components/SessionStats';
import AwayAlertModal from '@/components/AwayAlertModal';
import TimerToast from '@/components/TimerToast';
import type { TimerPhase } from '@/hooks/useTimer';

export default function Home() {
  const [showAwayModal, setShowAwayModal] = useState(false);
  const [timerToast, setTimerToast] = useState<{ phase: TimerPhase; visible: boolean }>({
    phase: 'idle',
    visible: false,
  });

  const sounds = useNotificationSounds();
  const stats = useSessionStats();

  const handleTimerComplete = useCallback(
    (phase: TimerPhase) => {
      sounds.playTimerComplete();
      setTimerToast({ phase, visible: true });

      if (phase === 'study') {
        stats.endStudy();
      } else if (phase === 'break') {
        stats.endBreak();
      }
    },
    [sounds, stats]
  );

  const handlePhaseChange = useCallback(
    (phase: TimerPhase) => {
      sounds.playPhaseTransition();

      if (phase === 'study') {
        stats.startStudy();
      } else if (phase === 'break') {
        stats.startBreak();
      }

      // Recalculate focus score periodically
      stats.calculateFocusScore();
    },
    [sounds, stats]
  );

  const timer = useTimer(handleTimerComplete, handlePhaseChange);

  const handleFaceLost = useCallback(() => {
    sounds.playAwayAlert();
    sounds.speakWhyDidYouMove();
    stats.incrementAwayAlert();
    setShowAwayModal(true);
  }, [sounds, stats]);

  const handleFaceReturned = useCallback(() => {
    setShowAwayModal(false);
  }, []);

  const faceDetection = useFaceDetection(handleFaceLost, handleFaceReturned);
  const screenRecording = useScreenRecording();

  // Calculate focus score every minute
  useEffect(() => {
    const interval = setInterval(() => {
      stats.calculateFocusScore();
    }, 60000);
    return () => clearInterval(interval);
  }, [stats]);

  return (
    <div className="min-h-screen bg-[#f6f6f6]">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-[#e5e5e5] z-50 flex items-center justify-between px-4 md:px-16">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-[#e01f1f]" />
          <span className="text-xl font-bold text-[#333333]">FocusFlow</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f6f6f6] border border-[#e5e5e5]">
          <span
            className={`w-2 h-2 rounded-full ${timer.isRunning ? 'bg-[#22c55e]' : 'bg-[#e5e5e5]'}`}
          />
          <span className="text-sm text-[#666666]">
            {timer.isRunning ? 'Session Active' : 'Idle'}
          </span>
        </div>
      </header>

      {/* Toast */}
      <TimerToast
        phase={timerToast.phase}
        visible={timerToast.visible}
        onHide={() => setTimerToast((prev) => ({ ...prev, visible: false }))}
      />

      {/* Away Alert Modal */}
      <AwayAlertModal
        isOpen={showAwayModal}
        awayDuration={faceDetection.awayDuration}
        onDismiss={() => {
          setShowAwayModal(false);
          handleFaceReturned();
        }}
      />

      {/* Main Content */}
      <main className="pt-24 pb-12 px-4 md:px-16 max-w-[1280px] mx-auto">
        {/* Desktop: Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left column - Timer & Screen (3/5) */}
          <div className="lg:col-span-3 space-y-6">
            <TimerCard
              phase={timer.phase}
              formattedTime={timer.formattedTime}
              progress={timer.progress}
              isRunning={timer.isRunning}
              studyMinutes={timer.config.studyMinutes}
              breakMinutes={timer.config.breakMinutes}
              onStart={timer.start}
              onPause={timer.pause}
              onReset={timer.reset}
              onSkip={timer.skipPhase}
              onUpdateConfig={timer.updateConfig}
            />
            <ScreenRecordingCard
              status={screenRecording.status}
              isLoading={screenRecording.isLoading}
              videoRef={screenRecording.videoRef}
              onStartSharing={screenRecording.startSharing}
              onStopSharing={screenRecording.stopSharing}
            />
          </div>

          {/* Right column - Camera & Stats (2/5) */}
          <div className="lg:col-span-2 space-y-6">
            <CameraMonitor
              status={faceDetection.status}
              isCameraOn={faceDetection.isCameraOn}
              isLoading={faceDetection.isLoading}
              videoRef={faceDetection.videoRef}
              onStartCamera={faceDetection.startCamera}
              onStopCamera={faceDetection.stopDetection}
            />
            <SessionStats stats={stats.stats} formatDuration={stats.formatDuration} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center">
        <p className="text-sm text-[#999999]">FocusFlow — Built for serious study</p>
      </footer>
    </div>
  );
}
