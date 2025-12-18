import { FilesetResolver, HandLandmarker, type HandLandmarkerResult } from '@mediapipe/tasks-vision';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GestureState } from '../utils/gestureUtils';
import { classifyGesture, smoothValue } from '../utils/gestureUtils';

interface UseGestureControlOptions {
    onGestureChange?: (gesture: 'pinch' | 'open' | 'none') => void;
    onPalmMove?: (deltaX: number) => void;
}

export function useGestureControl(options: UseGestureControlOptions = {}) {
    const [isEnabled, setIsEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cursorPosition, setCursorPosition] = useState<{ x: number; y: number } | null>(null);
    const [currentGesture, setCurrentGesture] = useState<'pinch' | 'open' | 'none'>('none');

    const handLandmarkerRef = useRef<HandLandmarker | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const previousPalmXRef = useRef<number | null>(null);
    const smoothedCursorRef = useRef({ x: 0.5, y: 0.5 });
    const lastGestureRef = useRef<'pinch' | 'open' | 'none'>('none');

    const initializeHandLandmarker = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            const vision = await FilesetResolver.forVisionTasks(
                'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
            );

            const handLandmarker = await HandLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
                    delegate: 'GPU'
                },
                runningMode: 'VIDEO',
                numHands: 1
            });

            handLandmarkerRef.current = handLandmarker;
            setIsLoading(false);
            return true;
        } catch (err) {
            console.error('Failed to initialize hand landmarker:', err);
            setError('Failed to load gesture recognition model');
            setIsLoading(false);
            return false;
        }
    }, []);

    const startCamera = useCallback(async () => {
        try {
            // Use flexible constraints for iOS compatibility
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                },
                audio: false
            });

            // Wait for React to render the video element after isLoading becomes true
            await new Promise<void>((resolve, reject) => {
                let attempts = 0;
                const maxAttempts = 100; // ~1.6 seconds max wait
                const checkVideo = () => {
                    if (videoRef.current) {
                        resolve();
                    } else if (attempts++ > maxAttempts) {
                        reject(new Error('Video element not found'));
                    } else {
                        requestAnimationFrame(checkVideo);
                    }
                };
                checkVideo();
            });

            if (videoRef.current) {
                // iOS Safari compatibility attributes
                videoRef.current.setAttribute('webkit-playsinline', 'true');
                videoRef.current.setAttribute('playsinline', 'true');
                videoRef.current.muted = true;

                videoRef.current.srcObject = stream;

                // iOS requires waiting for loadedmetadata before play
                await new Promise<void>((resolve, reject) => {
                    const video = videoRef.current!;
                    if (video.readyState >= 2) {
                        resolve();
                    } else {
                        const onLoaded = () => {
                            video.removeEventListener('loadedmetadata', onLoaded);
                            resolve();
                        };
                        const onError = () => {
                            video.removeEventListener('error', onError);
                            reject(new Error('Video load error'));
                        };
                        video.addEventListener('loadedmetadata', onLoaded);
                        video.addEventListener('error', onError);
                    }
                });

                await videoRef.current.play();
                return true;
            }
            return false;
        } catch (err) {
            console.error('Failed to access camera:', err);
            setError('Failed to access camera. Please grant camera permission.');
            setIsLoading(false);
            return false;
        }
    }, []);

    const processFrame = useCallback(() => {
        if (!handLandmarkerRef.current || !videoRef.current || videoRef.current.readyState < 2) {
            animationFrameRef.current = requestAnimationFrame(processFrame);
            return;
        }

        const startTime = performance.now();
        const results: HandLandmarkerResult = handLandmarkerRef.current.detectForVideo(
            videoRef.current,
            startTime
        );

        const landmarks = results.landmarks?.[0] || null;
        const gestureState: GestureState = classifyGesture(landmarks, previousPalmXRef.current);

        // Update previous palm position
        if (gestureState.palmPosition) {
            previousPalmXRef.current = gestureState.palmPosition.x;
        }

        // Smooth cursor position
        if (gestureState.fingerPosition) {
            smoothedCursorRef.current.x = smoothValue(
                smoothedCursorRef.current.x,
                gestureState.fingerPosition.x,
                0.3
            );
            smoothedCursorRef.current.y = smoothValue(
                smoothedCursorRef.current.y,
                gestureState.fingerPosition.y,
                0.3
            );

            // Convert to screen coordinates (mirrored)
            setCursorPosition({
                x: (1 - smoothedCursorRef.current.x) * window.innerWidth,
                y: smoothedCursorRef.current.y * window.innerHeight
            });
        } else {
            setCursorPosition(null);
        }

        // Gesture change detection
        if (gestureState.gesture !== lastGestureRef.current) {
            lastGestureRef.current = gestureState.gesture;
            setCurrentGesture(gestureState.gesture);
            options.onGestureChange?.(gestureState.gesture);
        }

        // Palm movement for rotation (only when open hand)
        if (gestureState.gesture === 'open' && Math.abs(gestureState.palmDeltaX) > 0.002) {
            options.onPalmMove?.(gestureState.palmDeltaX * -3); // Multiply for sensitivity, negate for natural direction
        }

        animationFrameRef.current = requestAnimationFrame(processFrame);
    }, [options]);

    const enable = useCallback(async () => {
        const initialized = await initializeHandLandmarker();
        if (!initialized) return false;

        const cameraStarted = await startCamera();
        if (!cameraStarted) return false;

        setIsEnabled(true);
        animationFrameRef.current = requestAnimationFrame(processFrame);
        return true;
    }, [initializeHandLandmarker, startCamera, processFrame]);

    const disable = useCallback(() => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }

        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }

        if (handLandmarkerRef.current) {
            handLandmarkerRef.current.close();
            handLandmarkerRef.current = null;
        }

        setIsEnabled(false);
        setCursorPosition(null);
        setCurrentGesture('none');
        previousPalmXRef.current = null;
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            disable();
        };
    }, [disable]);

    return {
        isEnabled,
        isLoading,
        error,
        cursorPosition,
        currentGesture,
        videoRef,
        canvasRef,
        enable,
        disable
    };
}
