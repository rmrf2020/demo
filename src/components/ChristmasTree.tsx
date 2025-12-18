import { useFrame } from '@react-three/fiber';
import { useCallback, useRef } from 'react';
import * as THREE from 'three';
import { ROTATION_SPEED } from '../utils/geometryUtils';
import { SpiralRibbon } from './SpiralRibbon';
import { TreeDecorations } from './TreeDecorations';
import { TreeLeaves } from './TreeLeaves';
import { TreeStar } from './TreeStar';

interface ChristmasTreeProps {
    isExploded: boolean;
    onToggle: () => void;
    gestureRotation: number;
}

export function ChristmasTree({ isExploded, onToggle, gestureRotation }: ChristmasTreeProps) {
    const groupRef = useRef<THREE.Group>(null);
    const targetRotationRef = useRef(0);

    useFrame((_, delta) => {
        if (!groupRef.current) return;

        // Auto-rotate slowly
        targetRotationRef.current += ROTATION_SPEED * delta;

        // Add gesture-based rotation
        const targetY = targetRotationRef.current + gestureRotation;

        // Smooth rotation
        groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * delta * 3;
    });

    const handleClick = useCallback((e: THREE.Event) => {
        e.stopPropagation();
        onToggle();
    }, [onToggle]);

    return (
        <group ref={groupRef} onClick={handleClick}>
            {/* Tree foliage */}
            <TreeLeaves isExploded={isExploded} />

            {/* Decorations */}
            <TreeDecorations isExploded={isExploded} />

            {/* Spiral ribbon */}
            <SpiralRibbon isExploded={isExploded} />

            {/* Star on top */}
            <TreeStar isExploded={isExploded} />
        </group>
    );
}
