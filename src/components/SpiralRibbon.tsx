import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
    LERP_SPEED,
    RIBBON_COUNT,
    generateExplodedPosition,
    generateSpiralPosition,
    randomRotation,
} from '../utils/geometryUtils';

interface SpiralRibbonProps {
    isExploded: boolean;
}

export function SpiralRibbon({ isExploded }: SpiralRibbonProps) {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    const positions = useMemo(() => {
        const treePositions: THREE.Vector3[] = [];
        const explodedPositions: THREE.Vector3[] = [];
        const currentPositions: THREE.Vector3[] = [];
        const rotations: THREE.Euler[] = [];
        const scales: number[] = [];

        for (let i = 0; i < RIBBON_COUNT; i++) {
            const treePos = generateSpiralPosition(i, RIBBON_COUNT);
            const explodedPos = generateExplodedPosition();

            treePositions.push(treePos);
            explodedPositions.push(explodedPos);
            currentPositions.push(treePos.clone());
            rotations.push(randomRotation());
            scales.push(0.025 + Math.random() * 0.015);
        }

        return { treePositions, explodedPositions, currentPositions, rotations, scales };
    }, []);

    const geometry = useMemo(() => new THREE.TetrahedronGeometry(1, 0), []);

    const material = useMemo(() => new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        roughness: 0.2,
        metalness: 0.5,
        emissive: '#FFB7C5',
        emissiveIntensity: 0.2,
    }), []);

    useFrame((_, delta) => {
        if (!meshRef.current) return;

        const lerpFactor = Math.min(LERP_SPEED * delta, 1);

        for (let i = 0; i < RIBBON_COUNT; i++) {
            const targetPos = isExploded ? positions.explodedPositions[i] : positions.treePositions[i];
            positions.currentPositions[i].lerp(targetPos, lerpFactor);

            dummy.position.copy(positions.currentPositions[i]);
            dummy.rotation.copy(positions.rotations[i]);
            dummy.rotation.x += delta * 0.8;
            dummy.rotation.y += delta * 0.6;
            positions.rotations[i].copy(dummy.rotation);

            const scale = positions.scales[i];
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();

            meshRef.current.setMatrixAt(i, dummy.matrix);
        }

        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh
            ref={meshRef}
            args={[geometry, material, RIBBON_COUNT]}
            frustumCulled={false}
        />
    );
}
