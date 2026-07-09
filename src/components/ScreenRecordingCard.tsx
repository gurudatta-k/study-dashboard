import { useEffect, type RefObject } from 'react';
import { Monitor, MonitorOff, Loader2 } from 'lucide-react';
import type { ScreenStatus } from '@/hooks/useScreenRecording';

interface ScreenRecordingCardProps {
  status: ScreenStatus;
  isLoading: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  onStartSharing: () => void;
  onStopSharing: () => void;
}

export default function ScreenRecordingCard({
  status,
  isLoading,
  videoRef,
  onStartSharing,
  onStopSharing,
}: ScreenRecordingCardProps) {
  const isSharing = status === 'sharing';

  // Ensure video plays when ref is set
  useEffect(() => {
    if (videoRef.current && isSharing) {
      videoRef.current.play().catch(() => {});
    }
  }, [videoRef, isSharing]);

  return (
    <div className="bg-white rounded-3xl border border-[#e5e5e5] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-[#333333]">Screen Monitor</h3>
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f6f6f6] border border-[#e5e5e5]">
          <span
            className={`w-2 h-2 rounded-full ${isSharing ? 'bg-[#e01f1f] animate-pulse-ring' : 'bg-[#999999]'}`}
          />
          <span className="text-sm text-[#666666]">
            {isSharing ? 'Recording' : 'Stopped'}
          </span>
        </div>
      </div>

      {/* Screen Preview */}
      <div className="relative rounded-2xl overflow-hidden bg-[#1a1a1a] aspect-video">
        {isSharing ? (
          <>
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              muted
              playsInline
              autoPlay
            />
            {/* Live indicator */}
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e01f1f] animate-pulse-ring" />
              <span className="text-xs font-semibold text-white drop-shadow-md">
                LIVE
              </span>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <Monitor className="w-12 h-12 text-[#cccccc] mb-2" />
            <span className="text-sm text-[#999999]">No screen shared</span>
          </div>
        )}

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 text-white animate-spin mb-2" />
            <span className="text-sm text-white">Starting...</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-4">
        {isSharing ? (
          <button
            onClick={onStopSharing}
            className="w-full flex items-center justify-center gap-2 bg-[#e01f1f] text-white rounded-lg px-6 py-2.5 text-sm font-medium hover:bg-[#c91b1b] transition-colors"
          >
            <MonitorOff className="w-4 h-4" />
            Stop Sharing
          </button>
        ) : (
          <button
            onClick={onStartSharing}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-[#333333] text-white rounded-lg px-6 py-2.5 text-sm font-medium hover:bg-black transition-colors disabled:opacity-50"
          >
            <Monitor className="w-4 h-4" />
            Share Screen
          </button>
        )}
      </div>

      {/* Info text */}
      <p className="mt-3 text-xs text-[#999999] text-center">
        Real-time monitoring only. Nothing is saved.
      </p>
    </div>
  );
}
