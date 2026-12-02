import { useEffect, useRef, useState } from "react";
import AudioEngine from "../../lib/AudioEngine";

export type PlayerStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useAudioPlayer() {
    const engineRef = useRef<AudioEngine | null>(null);

    const [status, setStatus] = useState<PlayerStatus>('idle');
    const [error, setError] = useState<string | null>(null);
    const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        return () => {
            engineRef.current?.destroy();
        }
    }, []);

    async function load(file: File) {
        if(!file.type.startsWith('audio/')) {
            setError('Please choose an audio file');
            setStatus('error');
            return;
        }

        engineRef.current?.destroy();
        const engine = new AudioEngine(() => setIsPlaying(false));
        engineRef.current = engine;

        setStatus('loading');
        setError(null);
        setBuffer(null);
        setIsPlaying(false);

        try {
            const decoded = await engine.load(file);
            setBuffer(decoded);
            setStatus('ready');
        } catch (err) {
            console.error(err);
            setError('Could not decode this file');
            setStatus('error');
        }
    }

    async function play() {
        const engine = engineRef.current;
        if (!engine) return;
        setIsPlaying(true);
        await engine.play();
    }

    function pause() {
        engineRef.current?.pause();
        setIsPlaying(false);
    }

    function stop() {
        engineRef.current?.stop();
        setIsPlaying(false);
    }

    function setVolume(value: number) {
        engineRef.current?.setVolume(value);
    }

    function getCurrentTime() {
        return engineRef.current?.getCurrentTime() ?? 0;
    }

    function seek(seconds: number) {
        engineRef.current?.seek(seconds);
    }

    return { status, error, buffer, isPlaying, load, play, stop, pause, setVolume, getCurrentTime, seek };
}