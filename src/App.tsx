import { useCallback, useEffect, useRef, useState } from 'react';
import { GestureCursor } from './components/GestureCursor';
import { Scene } from './components/Scene';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useGestureControl } from './hooks/useGestureControl';
import { LandingPage } from './pages/LandingPage';

type AppState = 'landing' | 'experience';

function App() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [gestureRotation, setGestureRotation] = useState(0);
  const sceneGestureRef = useRef<((gesture: 'pinch' | 'open' | 'none') => void) | null>(null);

  const {
    isPlaying,
    toggle: toggleAudio,
    play: playAudio
  } = useAudioPlayer('/christmas-music.mp3');

  const handleGestureChange = useCallback((gesture: 'pinch' | 'open' | 'none') => {
    // Forward gesture to scene for state changes
    if (sceneGestureRef.current) {
      sceneGestureRef.current(gesture);
    }
  }, []);

  const handlePalmMove = useCallback((deltaX: number) => {
    setGestureRotation(prev => prev + deltaX);
  }, []);

  const {
    isEnabled: gestureEnabled,
    isLoading: gestureLoading,
    cursorPosition,
    currentGesture,
    videoRef,
    enable: enableGesture
  } = useGestureControl({
    onGestureChange: handleGestureChange,
    onPalmMove: handlePalmMove
  });

  // Forward gesture changes to scene
  useEffect(() => {
    if (gestureEnabled && appState === 'experience') {
      // Create a custom event or use a ref to communicate
      const event = new CustomEvent('gestureChange', { detail: currentGesture });
      window.dispatchEvent(event);
    }
  }, [currentGesture, gestureEnabled, appState]);

  const handleEnter = useCallback(() => {
    setAppState('experience');
    playAudio();
  }, [playAudio]);

  const handleGestureMode = useCallback(async () => {
    const success = await enableGesture();
    if (success) {
      setAppState('experience');
      playAudio();
    }
  }, [enableGesture, playAudio]);

  return (
    <div className="relative w-full h-full">
      {/* 3D Scene (always rendered in background) */}
      {appState === 'experience' && (
        <Scene
          gestureRotation={gestureRotation}
        />
      )}

      {/* Landing Page Overlay */}
      {appState === 'landing' && (
        <LandingPage
          onEnter={handleEnter}
          onGestureMode={handleGestureMode}
          isLoading={gestureLoading}
        />
      )}

      {/* Gesture cursor */}
      {gestureEnabled && (
        <GestureCursor
          position={cursorPosition}
          gesture={currentGesture}
        />
      )}

      {/* Camera preview - render when loading or enabled so videoRef is available */}
      {(gestureEnabled || gestureLoading) && (
        <div className="camera-preview glass">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      )}

      {/* Audio control */}
      {appState === 'experience' && (
        <button
          className="audio-control glass"
          onClick={toggleAudio}
          aria-label={isPlaying ? 'Mute audio' : 'Play audio'}
        >
          {isPlaying ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFB7C5"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFB7C5"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
        </button>
      )}

      {/* Hint text */}
      {appState === 'experience' && !gestureEnabled && (
        <p className="hint-text">
          Click anywhere to toggle • Gesture mode for hand control
        </p>
      )}

      {appState === 'experience' && gestureEnabled && (
        <p className="hint-text">
          ✋ Open palm to scatter • ✊ Pinch to gather • Move hand to rotate
        </p>
      )}
    </div>
  );
}

export default App;
