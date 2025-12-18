import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ChristmasTree } from './ChristmasTree';
import { Lighting } from './Lighting';

interface SceneProps {
    gestureRotation: number;
}

export function Scene({ gestureRotation }: SceneProps) {
    const [isExploded, setIsExploded] = useState(false);
    const gestureStateRef = useRef<'pinch' | 'open' | 'none'>('none');

    const handleToggle = useCallback(() => {
        setIsExploded(prev => !prev);
    }, []);

    // Handle gesture state changes
    const handleGestureUpdate = useCallback((gesture: 'pinch' | 'open' | 'none') => {
        if (gesture !== gestureStateRef.current) {
            gestureStateRef.current = gesture;

            if (gesture === 'pinch') {
                setIsExploded(false);
            } else if (gesture === 'open') {
                setIsExploded(true);
            }
        }
    }, []);

    // Listen for gesture change events from App component
    useEffect(() => {
        const handleGestureEvent = (event: CustomEvent<'pinch' | 'open' | 'none'>) => {
            handleGestureUpdate(event.detail);
        };

        window.addEventListener('gestureChange', handleGestureEvent as EventListener);
        return () => {
            window.removeEventListener('gestureChange', handleGestureEvent as EventListener);
        };
    }, [handleGestureUpdate]);

    return (
        <Canvas
            className="canvas-container"
            camera={{ position: [0, 0, 10], fov: 50 }}
            gl={{
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance'
            }}
            dpr={[1, 2]}
            onClick={handleToggle}
        >
            {/* Background color */}
            <color attach="background" args={['#050103']} />

            <Suspense fallback={null}>
                {/* Lighting setup */}
                <Lighting />

                {/* Main Christmas tree */}
                <ChristmasTree
                    isExploded={isExploded}
                    onToggle={handleToggle}
                    gestureRotation={gestureRotation}
                />

                {/* Post-processing effects */}
                <EffectComposer>
                    <Bloom
                        luminanceThreshold={0.2}
                        luminanceSmoothing={0.9}
                        intensity={1.2}
                        mipmapBlur
                    />
                    <Vignette
                        eskil={false}
                        offset={0.1}
                        darkness={0.5}
                    />
                </EffectComposer>
            </Suspense>
        </Canvas>
    );
}

export { Scene as default };
