import { useCallback, useRef } from 'react';

// Threshold values for gesture detection - relaxed for better recognition
const PINCH_THRESHOLD = 0.12; // Increased from 0.08 for easier detection
const PINCH_THRESHOLD_STRICT = 0.08; // Strict threshold for definite pinch
const OPEN_HAND_THRESHOLD = 0.15;

export interface GestureState {
    gesture: 'pinch' | 'open' | 'none';
    palmPosition: { x: number; y: number } | null;
    fingerPosition: { x: number; y: number } | null;
    palmDeltaX: number;
}

/**
 * Calculate distance between two landmarks
 */
export function calculateDistance(
    point1: { x: number; y: number; z: number },
    point2: { x: number; y: number; z: number }
): number {
    const dx = point1.x - point2.x;
    const dy = point1.y - point2.y;
    const dz = point1.z - point2.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Calculate 2D distance (ignoring depth for more stable detection)
 */
export function calculateDistance2D(
    point1: { x: number; y: number },
    point2: { x: number; y: number }
): number {
    const dx = point1.x - point2.x;
    const dy = point1.y - point2.y;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Check if a finger is bent (tip closer to wrist than knuckle)
 */
export function isFingerBent(
    landmarks: Array<{ x: number; y: number; z: number }>,
    tipIndex: number,
    mcpIndex: number
): boolean {
    const wrist = landmarks[0];
    const tip = landmarks[tipIndex];
    const mcp = landmarks[mcpIndex];

    const tipToWrist = calculateDistance2D(tip, wrist);
    const mcpToWrist = calculateDistance2D(mcp, wrist);

    // Finger is bent if tip is closer to wrist than MCP joint
    return tipToWrist < mcpToWrist * 1.1;
}

/**
 * Detect if hand is in pinch gesture
 * Uses multiple detection methods for better accuracy
 */
export function detectPinch(landmarks: Array<{ x: number; y: number; z: number }>): boolean {
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];

    // Primary: thumb-index distance
    const thumbIndexDist = calculateDistance(thumbTip, indexTip);

    // Secondary: thumb-middle distance (some people pinch with middle finger)
    const thumbMiddleDist = calculateDistance(thumbTip, middleTip);

    // Also use 2D distance for more stable detection
    const thumbIndex2D = calculateDistance2D(thumbTip, indexTip);

    // Pinch detected if any of the following:
    // 1. Strict 3D distance threshold met
    // 2. Relaxed threshold with 2D confirmation
    // 3. Thumb touching middle finger (alternative pinch)
    return (
        thumbIndexDist < PINCH_THRESHOLD_STRICT ||
        (thumbIndexDist < PINCH_THRESHOLD && thumbIndex2D < 0.1) ||
        thumbMiddleDist < PINCH_THRESHOLD_STRICT
    );
}

/**
 * Detect if hand is closed (fist-like, for gathering)
 * More lenient than strict pinch - detects when fingers are curled
 */
export function detectClosedHand(landmarks: Array<{ x: number; y: number; z: number }>): boolean {
    // Check if most fingers are bent
    const indexBent = isFingerBent(landmarks, 8, 5);    // Index: tip=8, mcp=5
    const middleBent = isFingerBent(landmarks, 12, 9);  // Middle: tip=12, mcp=9
    const ringBent = isFingerBent(landmarks, 16, 13);   // Ring: tip=16, mcp=13
    const pinkyBent = isFingerBent(landmarks, 20, 17);  // Pinky: tip=20, mcp=17

    const bentCount = [indexBent, middleBent, ringBent, pinkyBent].filter(Boolean).length;

    // Hand is closed if at least 3 fingers are bent
    return bentCount >= 3;
}

/**
 * Detect if hand is open (all fingers extended)
 * Measures distances between fingertips and wrist
 */
export function detectOpenHand(landmarks: Array<{ x: number; y: number; z: number }>): boolean {
    const wrist = landmarks[0];
    const fingertips = [landmarks[8], landmarks[12], landmarks[16], landmarks[20]]; // Index, middle, ring, pinky

    // Check if all fingertips are extended (far from wrist)
    const allExtended = fingertips.every(tip => {
        const distance = calculateDistance(tip, wrist);
        return distance > OPEN_HAND_THRESHOLD;
    });

    // Also check that fingers are NOT bent
    const noBentFingers = !isFingerBent(landmarks, 8, 5) &&
        !isFingerBent(landmarks, 12, 9) &&
        !isFingerBent(landmarks, 16, 13);

    // Also check thumb is not too close to index (not pinching)
    const notPinching = !detectPinch(landmarks);

    return allExtended && notPinching && noBentFingers;
}

/**
 * Get palm center position (normalized 0-1)
 */
export function getPalmCenter(landmarks: Array<{ x: number; y: number; z: number }>): { x: number; y: number } {
    const wrist = landmarks[0];
    const middleMcp = landmarks[9]; // Middle finger MCP joint

    return {
        x: (wrist.x + middleMcp.x) / 2,
        y: (wrist.y + middleMcp.y) / 2
    };
}

/**
 * Get index finger tip position (for cursor)
 */
export function getFingerPosition(landmarks: Array<{ x: number; y: number; z: number }>): { x: number; y: number } {
    const indexTip = landmarks[8];
    return {
        x: indexTip.x,
        y: indexTip.y
    };
}

/**
 * Smooth a value using lerp
 */
export function smoothValue(current: number, target: number, smoothing: number): number {
    return current + (target - current) * smoothing;
}

/**
 * Custom hook for smoothed position tracking
 */
export function useSmoothPosition(smoothing: number = 0.3) {
    const positionRef = useRef({ x: 0.5, y: 0.5 });

    const updatePosition = useCallback((newX: number, newY: number) => {
        positionRef.current.x = smoothValue(positionRef.current.x, newX, smoothing);
        positionRef.current.y = smoothValue(positionRef.current.y, newY, smoothing);
        return { ...positionRef.current };
    }, [smoothing]);

    return { positionRef, updatePosition };
}

/**
 * Classify the current gesture from landmarks
 */
export function classifyGesture(
    landmarks: Array<{ x: number; y: number; z: number }> | null,
    previousPalmX: number | null
): GestureState {
    if (!landmarks || landmarks.length < 21) {
        return {
            gesture: 'none',
            palmPosition: null,
            fingerPosition: null,
            palmDeltaX: 0
        };
    }

    const isPinching = detectPinch(landmarks);
    const isClosed = detectClosedHand(landmarks); // Also detect closed fist as "pinch"
    const isOpen = detectOpenHand(landmarks);
    const palmPosition = getPalmCenter(landmarks);
    const fingerPosition = getFingerPosition(landmarks);

    // Calculate palm movement delta
    const palmDeltaX = previousPalmX !== null ? palmPosition.x - previousPalmX : 0;

    let gesture: 'pinch' | 'open' | 'none' = 'none';
    // Pinch OR closed hand both trigger "pinch" (gathering effect)
    if (isPinching || isClosed) {
        gesture = 'pinch';
    } else if (isOpen) {
        gesture = 'open';
    }

    return {
        gesture,
        palmPosition,
        fingerPosition,
        palmDeltaX
    };
}
