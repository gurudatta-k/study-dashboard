import { useState, useRef, useCallback, useEffect } from 'react';

export type ScreenStatus = 'stopped' | 'sharing';

interface ScreenRecordingState {
  status: ScreenStatus;
  isLoading: boolean;
}

export function useScreenRecording() {
  const [state, setState] = useState<ScreenRecordingState>({
    status: 'stopped',
    isLoading: false,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startSharing = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setState((prev) => ({ ...prev, status: 'sharing', isLoading: false }));

      // Handle user stopping via browser UI
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        stopSharing();
      });
    } catch (err) {
      console.error('Screen sharing error:', err);
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  const stopSharing = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState((prev) => ({ ...prev, status: 'stopped' }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return {
    ...state,
    videoRef,
    startSharing,
    stopSharing,
  };
}
