import { useCallback, useEffect, useRef, useState } from 'react';

export function useAudioPlayer(audioUrl: string) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        // Create audio element
        const audio = new Audio(audioUrl);
        audio.loop = true;
        audio.volume = 0.3;

        audio.addEventListener('canplaythrough', () => {
            setIsLoaded(true);
        });

        audio.addEventListener('error', (e) => {
            console.warn('Audio loading failed:', e);
            setIsLoaded(false);
        });

        audioRef.current = audio;

        return () => {
            audio.pause();
            audio.src = '';
        };
    }, [audioUrl]);

    const play = useCallback(() => {
        if (audioRef.current && isLoaded) {
            audioRef.current.play().then(() => {
                setIsPlaying(true);
            }).catch((err) => {
                console.warn('Audio play failed:', err);
            });
        }
    }, [isLoaded]);

    const pause = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.pause();
            setIsPlaying(false);
        }
    }, []);

    const toggle = useCallback(() => {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }, [isPlaying, play, pause]);

    return {
        isPlaying,
        isLoaded,
        play,
        pause,
        toggle
    };
}
