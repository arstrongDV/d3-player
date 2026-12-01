import { useEffect, useEffectEvent, useRef } from 'react';
import { getPeaks } from '../../../lib/getPeaks';
import { drawWaveform } from '../../../lib/drawWaveform';
import style from './Waveform.module.css';

type WaveformProps = {
    buffer: AudioBuffer;
    getCurrentTime: () => number;
    onSeek: (seconds: number) => void;
};

const Waveform = ({ buffer, getCurrentTime, onSeek }: WaveformProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Always read the latest props, without becoming effect dependencies
  const readTime = useEffectEvent(() => getCurrentTime());
  const handleSeek = useEffectEvent((seconds: number) => onSeek(seconds));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    return drawWaveform(container, getPeaks(buffer, 200), buffer.duration, {
      getCurrentTime: () => readTime(),
      onSeek: seconds => handleSeek(seconds),
    });
  }, [buffer]);

  return <div ref={containerRef} className={style.waveform} />;
};

export default Waveform;