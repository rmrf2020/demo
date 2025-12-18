import { ContactShadows, Environment, SpotLight } from '@react-three/drei';

export function Lighting() {
    return (
        <>
            {/* Environment for reflections */}
            <Environment preset="city" />

            {/* Main ambient light */}
            <ambientLight intensity={0.1} />

            {/* Pink rim light from top-right */}
            <SpotLight
                position={[5, 8, 5]}
                angle={0.6}
                penumbra={1}
                intensity={50}
                color="#FF69B4"
                castShadow={false}
                distance={20}
            />

            {/* Secondary rim light from left */}
            <SpotLight
                position={[-5, 6, -3]}
                angle={0.5}
                penumbra={0.8}
                intensity={30}
                color="#E0B0FF"
                castShadow={false}
                distance={15}
            />

            {/* Ground light (simulating floor glow) */}
            <pointLight
                position={[0, -4, 0]}
                color="#FFB7C5"
                intensity={5}
                distance={8}
                decay={2}
            />

            {/* Back light for depth */}
            <pointLight
                position={[0, 2, -6]}
                color="#FF69B4"
                intensity={3}
                distance={12}
                decay={2}
            />

            {/* Contact shadows for grounding */}
            <ContactShadows
                position={[0, -3.5, 0]}
                opacity={0.4}
                scale={15}
                blur={2.5}
                far={4}
                color="#1a0010"
            />
        </>
    );
}
