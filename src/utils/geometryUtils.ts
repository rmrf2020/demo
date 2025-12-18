import * as THREE from 'three';

// Tree dimensions
export const TREE_HEIGHT = 6;
export const TREE_BASE_RADIUS = 2.5;
export const TREE_TOP_Y = 3;
export const TREE_BOTTOM_Y = -3;

// Particle counts
export const LEAVES_COUNT = 5000;
export const DECORATIONS_COUNT = 800;
export const RIBBON_COUNT = 600;

// Animation
export const LERP_SPEED = 2.5;
export const ROTATION_SPEED = 0.15;

// Colors
export const PINK_COLORS = [
    new THREE.Color('#FFB7C5'),
    new THREE.Color('#FF69B4'),
    new THREE.Color('#FF85A2'),
    new THREE.Color('#FFA0B4'),
];

export const DECORATION_COLORS = [
    new THREE.Color('#FFFFFF'),
    new THREE.Color('#E0B0FF'),
    new THREE.Color('#F0E6FF'),
];

/**
 * Generate a random position within a cone shape (for tree form)
 */
export function generateTreePosition(index: number, total: number): THREE.Vector3 {
    // Distribute points vertically with some randomness
    const normalizedY = Math.random();
    const y = TREE_BOTTOM_Y + normalizedY * TREE_HEIGHT;

    // Radius decreases as we go up (cone shape)
    const radiusAtHeight = (1 - normalizedY) * TREE_BASE_RADIUS * (0.6 + Math.random() * 0.4);

    // Random angle around the tree
    const angle = Math.random() * Math.PI * 2;

    const x = Math.cos(angle) * radiusAtHeight;
    const z = Math.sin(angle) * radiusAtHeight;

    return new THREE.Vector3(x, y, z);
}

/**
 * Generate an exploded/scattered position
 */
export function generateExplodedPosition(): THREE.Vector3 {
    const radius = 6 + Math.random() * 6;
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * Math.PI * 2;

    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.sin(phi) * Math.sin(theta);
    const z = radius * Math.cos(phi);

    return new THREE.Vector3(x, y, z);
}

/**
 * Generate spiral ribbon positions
 */
export function generateSpiralPosition(index: number, total: number): THREE.Vector3 {
    const loops = 3;
    const t = index / total;
    const angle = t * Math.PI * 2 * loops;
    const y = TREE_BOTTOM_Y + t * TREE_HEIGHT * 0.95;

    // Radius decreases as we go up (following tree shape)
    const normalizedY = t;
    const radius = (1 - normalizedY * 0.9) * TREE_BASE_RADIUS * 0.85;

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    return new THREE.Vector3(x, y, z);
}

/**
 * Generate decoration positions (on the surface of the tree)
 */
export function generateDecorationPosition(index: number, total: number): THREE.Vector3 {
    const pos = generateTreePosition(index, total);
    // Slightly push outward for surface effect
    const dir = new THREE.Vector3(pos.x, 0, pos.z).normalize();
    pos.add(dir.multiplyScalar(0.1));
    return pos;
}

/**
 * Create a random rotation
 */
export function randomRotation(): THREE.Euler {
    return new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
    );
}

/**
 * Create a random scale with variation
 */
export function randomScale(base: number, variation: number): THREE.Vector3 {
    const scale = base + (Math.random() - 0.5) * variation;
    return new THREE.Vector3(scale, scale, scale);
}

/**
 * Lerp between two Vector3 with delta time
 */
export function lerpVector3(current: THREE.Vector3, target: THREE.Vector3, alpha: number): void {
    current.lerp(target, alpha);
}

/**
 * Pick a random item from an array
 */
export function randomPick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}
