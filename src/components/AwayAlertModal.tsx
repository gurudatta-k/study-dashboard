import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

interface AwayAlertModalProps {
  isOpen: boolean;
  awayDuration: number;
  onDismiss: () => void;
}

function formatAwayTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function AwayAlertModal({
  isOpen,
  awayDuration,
  onDismiss,
}: AwayAlertModalProps) {
  const repeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Repeat voice alert every 15 seconds
  useEffect(() => {
    if (isOpen) {
      // Speak immediately
      speakMessage();

      repeatRef.current = setInterval(() => {
        speakMessage();
      }, 15000);
    }

    return () => {
      if (repeatRef.current) {
        clearInterval(repeatRef.current);
        repeatRef.current = null;
      }
    };
  }, [isOpen]);

  const speakMessage = () => {
    try {
      if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance('Why did you move away?');
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      // Speech synthesis not available
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/45"
        onClick={onDismiss}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl p-8 md:p-12 max-w-[480px] w-[90%] mx-4 animate-slide-up">
        {/* Warning icon */}
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-full bg-[rgba(224,31,31,0.1)] flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-[#e01f1f]" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-center text-3xl font-bold text-[#333333] mt-6">
          Where did you go?
        </h2>

        {/* Subtitle */}
        <p className="text-center text-base text-[#666666] mt-3">
          Your face is no longer detected. Stay focused and return to your studies.
        </p>

        {/* Quote box */}
        <div className="mt-6 bg-[#f6f6f6] border-l-4 border-[#e01f1f] rounded-r-lg px-5 py-4">
          <p className="text-xl font-medium text-[#333333]">
            &ldquo;Why did you move away?&rdquo;
          </p>
        </div>

        {/* Away timer */}
        <div className="mt-6 text-center">
          <span className="text-sm text-[#666666]">Away for: </span>
          <span className="text-2xl font-semibold text-[#e01f1f]">
            {formatAwayTime(awayDuration)}
          </span>
        </div>

        {/* Dismiss button */}
        <button
          onClick={onDismiss}
          className="mt-8 w-full flex items-center justify-center gap-2 bg-[#333333] text-white rounded-lg px-10 py-3.5 text-base font-medium hover:bg-black transition-all duration-200 hover:-translate-y-0.5"
        >
          I&apos;m Back
        </button>
      </div>
    </div>
  );
}
