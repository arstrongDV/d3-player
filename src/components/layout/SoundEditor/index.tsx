import React from 'react'
import style from './SoundEditor.module.css'

type SoundStatus = 'play' | 'pause' | 'stop';

type SoundEditorProps = {
    onVolumeChange: (value: number) => void;
    togglePlayer: (value: SoundStatus) => void;
}

const SoundEditor = ({ onVolumeChange, togglePlayer }: SoundEditorProps) => {
  return (
    <div id="soundEditor">
        <div id="controllPanel">
        <input
            type="range"
            onChange={(e) => onVolumeChange(+e.target.value)}
            defaultValue={1}
            min={-1}
            max={1}
            step={0.01}
        />

        <button type="button" onClick={() => togglePlayer('play')}>
            Play
        </button>

        <button type="button" onClick={() => togglePlayer('pause')}>
            Pause
        </button>

        <button type="button" onClick={() => togglePlayer('stop')}>
            Stop
        </button>
        </div>
    </div>
  )
}

export default React.memo(SoundEditor);
