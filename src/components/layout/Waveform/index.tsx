import { useEffect, useRef } from 'react';
import { getPeaks } from '../../../lib/getPeaks';
import { drawWaveform } from '../../../lib/drawWaveform';
import style from './Waveform.module.css';

type WaveformProps = {
  buffer: AudioBuffer;
  currentTime: number;
};

const Waveform = ({ buffer, currentTime }: WaveformProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const mouseCursorRef = useRef<((seconds: number) => void | null)>(null)

    useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    mouseCursorRef.current = drawWaveform(container, getPeaks(buffer, 200), buffer.duration);

    return () => {
        container.replaceChildren();
        mouseCursorRef.current = null;
    }
    }, [buffer]);

    useEffect(() => {
        mouseCursorRef.current?.(currentTime);
    }, [currentTime]);

    return <div ref={containerRef} className={style.waveform} />;
};

export default Waveform;