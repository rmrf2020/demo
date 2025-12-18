import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
    LEAVES_COUNT,
    LERP_SPEED,
    PINK_COLORS,
    generateExplodedPosition,
    generateTreePosition,
    randomRotation
} from '../utils/geometryUtils';

interface TreeLeavesProps {
    isExploded: boolean;
}

export function TreeLeaves({ isExploded }: TreeLeavesProps) {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    // Store target positions and current positions
    const positions = useMemo(() => {
        const treePositions: THREE.Vector3[] = [];
        const explodedPositions: THREE.Vector3[] = [];
        const currentPositions: THREE.Vector3[] = [];
        const rotations: THREE.Euler[] = [];
        const scales: number[] = [];
        const colorIndices: number[] = [];

        for (let i = 0; i < LEAVES_COUNT; i++) {
            const treePos = generateTreePosition(i, LEAVES_COUNT);
            const explodedPos = generateExplodedPosition();

            treePositions.push(treePos);
            explodedPositions.push(explodedPos);
            currentPositions.push(treePos.clone());
            rotations.push(randomRotation());
            scales.push(0.04 + Math.random() * 0.04);
            colorIndices.push(Math.floor(Math.random() * PINK_COLORS.length));
        }

        return { treePositions, explodedPositions, currentPositions, rotations, scales, colorIndices };
    }, []);

    // Create geometry and material
    const geometry = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);

    const material = useMemo(() => new THREE.MeshStandardMaterial({
        roughness: 0.4,
        metalness: 0.3,
        vertexColors: true,
    }), []);

    // Initialize instance colors
    useMemo(() => {
        if (!meshRef.current) return;

        const colors = new Float32Array(LEAVES_COUNT * 3);
        for (let i = 0; i < LEAVES_COUNT; i++) {
            const color = PINK_COLORS[positions.colorIndices[i]];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }

        meshRef.current.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
    }, [positions.colorIndices]);

    useFrame((_, delta) => {
        if (!meshRef.current) return;

        const lerpFactor = Math.min(LERP_SPEED * delta, 1);

        for (let i = 0; i < LEAVES_COUNT; i++) {
            const targetPos = isExploded ? positions.explodedPositions[i] : positions.treePositions[i];
            positions.currentPositions[i].lerp(targetPos, lerpFactor);

            dummy.position.copy(positions.currentPositions[i]);
            dummy.rotation.copy(positions.rotations[i]);
            dummy.rotation.x += delta * 0.5;
            dummy.rotation.y += delta * 0.3;
            positions.rotations[i].copy(dummy.rotation);

            const scale = positions.scales[i];
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();

            meshRef.current.setMatrixAt(i, dummy.matrix);
        }

        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    // Initialize positions on mount
    useMemo(() => {
        if (!meshRef.current) return;

        for (let i = 0; i < LEAVES_COUNT; i++) {
            dummy.position.copy(positions.currentPositions[i]);
            dummy.rotation.copy(positions.rotations[i]);
            const scale = positions.scales[i];
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
    }, [dummy, positions]);

    return (
        <instancedMesh
            ref={meshRef}
            args={[geometry, material, LEAVES_COUNT]}
            frustumCulled={false}
        />
    );
}
