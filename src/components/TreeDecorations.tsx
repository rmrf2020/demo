import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
    DECORATIONS_COUNT,
    DECORATION_COLORS,
    LERP_SPEED,
    generateDecorationPosition,
    generateExplodedPosition,
    randomRotation,
} from '../utils/geometryUtils';

interface TreeDecorationsProps {
    isExploded: boolean;
}

export function TreeDecorations({ isExploded }: TreeDecorationsProps) {
    const cubesRef = useRef<THREE.InstancedMesh>(null);
    const icosRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    const cubeCount = Math.floor(DECORATIONS_COUNT * 0.5);
    const icoCount = DECORATIONS_COUNT - cubeCount;

    // Cube positions
    const cubeData = useMemo(() => {
        const treePositions: THREE.Vector3[] = [];
        const explodedPositions: THREE.Vector3[] = [];
        const currentPositions: THREE.Vector3[] = [];
        const rotations: THREE.Euler[] = [];
        const scales: number[] = [];
        const colorIndices: number[] = [];

        for (let i = 0; i < cubeCount; i++) {
            const treePos = generateDecorationPosition(i, cubeCount);
            const explodedPos = generateExplodedPosition();

            treePositions.push(treePos);
            explodedPositions.push(explodedPos);
            currentPositions.push(treePos.clone());
            rotations.push(randomRotation());
            scales.push(0.05 + Math.random() * 0.05);
            colorIndices.push(Math.floor(Math.random() * DECORATION_COLORS.length));
        }

        return { treePositions, explodedPositions, currentPositions, rotations, scales, colorIndices };
    }, [cubeCount]);

    // Icosahedron positions
    const icoData = useMemo(() => {
        const treePositions: THREE.Vector3[] = [];
        const explodedPositions: THREE.Vector3[] = [];
        const currentPositions: THREE.Vector3[] = [];
        const rotations: THREE.Euler[] = [];
        const scales: number[] = [];
        const colorIndices: number[] = [];

        for (let i = 0; i < icoCount; i++) {
            const treePos = generateDecorationPosition(i + cubeCount, icoCount);
            const explodedPos = generateExplodedPosition();

            treePositions.push(treePos);
            explodedPositions.push(explodedPos);
            currentPositions.push(treePos.clone());
            rotations.push(randomRotation());
            scales.push(0.04 + Math.random() * 0.04);
            colorIndices.push(Math.floor(Math.random() * DECORATION_COLORS.length));
        }

        return { treePositions, explodedPositions, currentPositions, rotations, scales, colorIndices };
    }, [icoCount, cubeCount]);

    const cubeGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
    const icoGeometry = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);

    const material = useMemo(() => new THREE.MeshStandardMaterial({
        roughness: 0.1,
        metalness: 0.9,
        envMapIntensity: 1.5,
        vertexColors: true,
    }), []);

    // Update cubes
    useFrame((_, delta) => {
        if (!cubesRef.current) return;

        const lerpFactor = Math.min(LERP_SPEED * delta, 1);

        for (let i = 0; i < cubeCount; i++) {
            const targetPos = isExploded ? cubeData.explodedPositions[i] : cubeData.treePositions[i];
            cubeData.currentPositions[i].lerp(targetPos, lerpFactor);

            dummy.position.copy(cubeData.currentPositions[i]);
            dummy.rotation.copy(cubeData.rotations[i]);
            dummy.rotation.x += delta * 0.3;
            dummy.rotation.y += delta * 0.5;
            cubeData.rotations[i].copy(dummy.rotation);

            const scale = cubeData.scales[i];
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();

            cubesRef.current.setMatrixAt(i, dummy.matrix);
        }

        cubesRef.current.instanceMatrix.needsUpdate = true;
    });

    // Update icosahedrons
    useFrame((_, delta) => {
        if (!icosRef.current) return;

        const lerpFactor = Math.min(LERP_SPEED * delta, 1);

        for (let i = 0; i < icoCount; i++) {
            const targetPos = isExploded ? icoData.explodedPositions[i] : icoData.treePositions[i];
            icoData.currentPositions[i].lerp(targetPos, lerpFactor);

            dummy.position.copy(icoData.currentPositions[i]);
            dummy.rotation.copy(icoData.rotations[i]);
            dummy.rotation.x += delta * 0.4;
            dummy.rotation.z += delta * 0.3;
            icoData.rotations[i].copy(dummy.rotation);

            const scale = icoData.scales[i];
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();

            icosRef.current.setMatrixAt(i, dummy.matrix);
        }

        icosRef.current.instanceMatrix.needsUpdate = true;
    });

    // Initialize cube colors
    useMemo(() => {
        if (!cubesRef.current) return;

        const colors = new Float32Array(cubeCount * 3);
        for (let i = 0; i < cubeCount; i++) {
            const color = DECORATION_COLORS[cubeData.colorIndices[i]];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        cubesRef.current.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
    }, [cubeData.colorIndices, cubeCount]);

    // Initialize ico colors
    useMemo(() => {
        if (!icosRef.current) return;

        const colors = new Float32Array(icoCount * 3);
        for (let i = 0; i < icoCount; i++) {
            const color = DECORATION_COLORS[icoData.colorIndices[i]];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        icosRef.current.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
    }, [icoData.colorIndices, icoCount]);

    return (
        <>
            <instancedMesh
                ref={cubesRef}
                args={[cubeGeometry, material, cubeCount]}
                frustumCulled={false}
            />
            <instancedMesh
                ref={icosRef}
                args={[icoGeometry, material, icoCount]}
                frustumCulled={false}
            />
        </>
    );
}
