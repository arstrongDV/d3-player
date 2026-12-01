import { PauseIcon, PlayIcon, StopIcon } from '../../../assets/icons';
import style from './SoundEditor.module.css';

type SoundEditorProps = {
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onVolumeChange: (value: number) => void;
};

const SoundEditor = ({
  isPlaying,
  onPlay,
  onPause,
  onStop,
  onVolumeChange
}: SoundEditorProps) => {
  return (
    <div className={style.soundEditor}>
      <div className={style.controls}>
        <button
          type="button"
          className={style.controlButton}
          onClick={onPlay}
          disabled={isPlaying}
          aria-label="Play"
        >
          <PlayIcon />
        </button>

        <button
          type="button"
          className={style.controlButton}
          onClick={onStop}
          aria-label="Stop"
        >
          <StopIcon />
        </button>

        <button
          type="button"
          className={style.controlButton}
          onClick={onPause}
          disabled={!isPlaying}
          aria-label="Pause"
        >
          <PauseIcon />
        </button>
      </div>

      <label className={style.volume}>
        Volume
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          defaultValue={1}
          onChange={event => onVolumeChange(event.target.valueAsNumber)}
        />
      </label>
    </div>
  );
};

export default SoundEditor;
