import { useEffect, useRef } from 'react';
import { getPeaks } from '../../../lib/getPeaks';
import { drawWaveform } from '../../../lib/drawWaveform';
import style from './Waveform.module.css';

type WaveformProps = {
  buffer: AudioBuffer;
};

const Waveform = ({ buffer }: WaveformProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    drawWaveform(container, getPeaks(buffer, 200), buffer.duration);

    return () => container.replaceChildren();
    }, [buffer]);

    return <div ref={containerRef} className={style.waveform} />;
};

export default Waveform;