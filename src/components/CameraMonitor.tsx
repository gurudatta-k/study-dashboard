import { useEffect, type RefObject } from 'react';
import { Camera, CameraOff, Loader2 } from 'lucide-react';
import type { FaceStatus } from '@/hooks/useFaceDetection';

interface CameraMonitorProps {
  status: FaceStatus;
  isCameraOn: boolean;
  isLoading: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  onStartCamera: () => void;
  onStopCamera: () => void;
}

export default function CameraMonitor({
  status,
  isCameraOn,
  isLoading,
  videoRef,
  onStartCamera,
  onStopCamera,
}: CameraMonitorProps) {
  const statusConfig = {
    off: { dot: '#999999', text: '#666666', label: 'Camera Off' },
    detected: { dot: '#22c55e', text: '#22c55e', label: 'Face Detected' },
    'no-face': { dot: '#e01f1f', text: '#e01f1f', label: 'No Face' },
  };

  const currentStatus = statusConfig[status];

  // Ensure video plays when ref is set
  useEffect(() => {
    if (videoRef.current && isCameraOn) {
      videoRef.current.play().catch(() => {});
    }
  }, [videoRef, isCameraOn]);

  return (
    <div className="bg-white rounded-3xl border border-[#e5e5e5] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-[#333333]">Focus Monitor</h3>
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f6f6f6] border border-[#e5e5e5]">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: currentStatus.dot }}
          />
          <span className="text-sm" style={{ color: currentStatus.text }}>
            {currentStatus.label}
          </span>
        </div>
      </div>

      {/* Camera Feed */}
      <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
        {isCameraOn ? (
          <>
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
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
            <CameraOff className="w-12 h-12 text-[#cccccc] mb-2" />
            <span className="text-sm text-[#999999]">Camera is off</span>
          </div>
        )}

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 text-white animate-spin mb-2" />
            <span className="text-sm text-white">Starting camera...</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-4">
        {isCameraOn ? (
          <button
            onClick={onStopCamera}
            className="w-full flex items-center justify-center gap-2 bg-[#f6f6f6] text-[#333333] border border-[#e5e5e5] rounded-lg px-6 py-2.5 text-sm font-medium hover:bg-[#e5e5e5] transition-colors"
          >
            <CameraOff className="w-4 h-4" />
            Stop Camera
          </button>
        ) : (
          <button
            onClick={onStartCamera}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-[#333333] text-white rounded-lg px-6 py-2.5 text-sm font-medium hover:bg-black transition-colors disabled:opacity-50"
          >
            <Camera className="w-4 h-4" />
            Start Camera
          </button>
        )}
      </div>

      {/* Privacy note */}
      <p className="mt-3 text-xs text-[#999999] text-center">
        All processing is local. No video leaves your browser.
      </p>
    </div>
  );
}
