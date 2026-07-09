import { useState, useRef, useCallback, useEffect } from 'react';
import * as faceapi from 'face-api.js';

export type FaceStatus = 'off' | 'detected' | 'no-face';

interface FaceDetectionState {
  status: FaceStatus;
  isCameraOn: boolean;
  isLoading: boolean;
  awayDuration: number;
}

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model';

export function useFaceDetection(
  onFaceLost: () => void,
  onFaceReturned: () => void
) {
  const [state, setState] = useState<FaceDetectionState>({
    status: 'off',
    isCameraOn: false,
    isLoading: false,
    awayDuration: 0,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const awayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const consecutiveDetections = useRef(0);
  const consecutiveMisses = useRef(0);
  const modelsLoaded = useRef(false);
  const isAlertActive = useRef(false);

  const loadModels = useCallback(async () => {
    if (modelsLoaded.current) return;
    try {
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      modelsLoaded.current = true;
    } catch (err) {
      console.error('Failed to load face detection models:', err);
    }
  }, []);

  const stopAwayTimer = useCallback(() => {
    if (awayTimerRef.current) {
      clearInterval(awayTimerRef.current);
      awayTimerRef.current = null;
    }
  }, []);

  const startAwayTimer = useCallback(() => {
    stopAwayTimer();
    setState((prev) => ({ ...prev, awayDuration: 0 }));
    awayTimerRef.current = setInterval(() => {
      setState((prev) => ({ ...prev, awayDuration: prev.awayDuration + 1 }));
    }, 1000);
  }, [stopAwayTimer]);

  const stopDetection = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    stopAwayTimer();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    consecutiveDetections.current = 0;
    consecutiveMisses.current = 0;
    isAlertActive.current = false;
    setState((prev) => ({
      ...prev,
      status: 'off',
      isCameraOn: false,
      awayDuration: 0,
    }));
  }, [stopAwayTimer]);

  const runDetection = useCallback(async () => {
    if (!videoRef.current || !modelsLoaded.current) return;

    try {
      const detections = await faceapi.detectAllFaces(
        videoRef.current,
        new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })
      );

      const facePresent = detections.length > 0;

      if (facePresent) {
        consecutiveDetections.current += 1;
        consecutiveMisses.current = 0;

        if (consecutiveDetections.current >= 3 && stateRef.current.status !== 'detected') {
          setState((prev) => ({ ...prev, status: 'detected' }));

          if (isAlertActive.current) {
            isAlertActive.current = false;
            onFaceReturned();
            stopAwayTimer();
            setState((prev) => ({ ...prev, awayDuration: 0 }));
          }
        }
      } else {
        consecutiveMisses.current += 1;
        consecutiveDetections.current = 0;

        // 10 consecutive misses at 500ms = 5 seconds
        if (consecutiveMisses.current >= 10 && !isAlertActive.current) {
          isAlertActive.current = true;
          setState((prev) => ({ ...prev, status: 'no-face' }));
          onFaceLost();
          startAwayTimer();
        }
      }
    } catch {
      // Detection error, skip this frame
    }
  }, [onFaceLost, onFaceReturned, startAwayTimer, stopAwayTimer]);

  // Keep stateRef updated
  const stateRef = useRef(state);
  stateRef.current = state;

  const startCamera = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      await loadModels();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setState((prev) => ({
        ...prev,
        isCameraOn: true,
        isLoading: false,
        status: 'detected',
      }));

      // Start detection loop every 500ms
      intervalRef.current = setInterval(runDetection, 500);
    } catch (err) {
      console.error('Camera error:', err);
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, [loadModels, runDetection]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopDetection();
      stopAwayTimer();
    };
  }, [stopDetection, stopAwayTimer]);

  return {
    ...state,
    videoRef,
    startCamera,
    stopDetection,
  };
}
