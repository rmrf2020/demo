import { Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { TREE_TOP_Y } from '../utils/geometryUtils';

interface TreeStarProps {
    isExploded: boolean;
}

export function TreeStar({ isExploded }: TreeStarProps) {
    const groupRef = useRef<THREE.Group>(null);
    const starRef = useRef<THREE.Mesh>(null);

    const targetY = isExploded ? 8 : TREE_TOP_Y + 0.5;
    const currentY = useRef(targetY);

    // Create custom star geometry
    const starGeometry = useMemo(() => {
        const shape = new THREE.Shape();
        const outerRadius = 0.35;
        const innerRadius = 0.14;
        const points = 5;

        for (let i = 0; i < points * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {
                shape.moveTo(x, y);
            } else {
                shape.lineTo(x, y);
            }
        }
        shape.closePath();

        const extrudeSettings = {
            depth: 0.08,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.02,
            bevelSegments: 2
        };

        return new THREE.ExtrudeGeometry(shape, extrudeSettings);
    }, []);

    const starMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: '#FFD700',
        emissive: '#FFD700',
        emissiveIntensity: 2,
        roughness: 0.2,
        metalness: 0.8,
    }), []);

    useFrame((state, delta) => {
        if (!groupRef.current || !starRef.current) return;

        // Smooth Y position transition
        currentY.current += (targetY - currentY.current) * delta * 2;
        groupRef.current.position.y = currentY.current;

        // Gentle rotation
        starRef.current.rotation.y += delta * 0.5;
        starRef.current.rotation.z = Math.sin(state.clock.elapsedTime) * 0.1;

        // Pulsing glow
        const pulse = 1.5 + Math.sin(state.clock.elapsedTime * 2) * 0.5;
        starMaterial.emissiveIntensity = pulse;
    });

    return (
        <group ref={groupRef} position={[0, TREE_TOP_Y + 0.5, 0]}>
            {/* Main star */}
            <mesh
                ref={starRef}
                geometry={starGeometry}
                material={starMaterial}
                rotation={[Math.PI / 2, 0, 0]}
                position={[0, 0, 0.04]}
            />

            {/* Glowing halo */}
            <pointLight
                color="#FFD700"
                intensity={3}
                distance={4}
                decay={2}
            />

            {/* Sparkles effect */}
            <Sparkles
                count={50}
                scale={1.5}
                size={3}
                speed={0.5}
                color="#FFD700"
                opacity={0.8}
            />

            {/* Secondary sparkles */}
            <Sparkles
                count={30}
                scale={2}
                size={2}
                speed={0.8}
                color="#FF69B4"
                opacity={0.6}
            />
        </group>
    );
}
