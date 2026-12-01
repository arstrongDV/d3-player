import FileUpload from '../FileUpload';
import SoundEditor from '../SoundEditor';
import Waveform from '../Waveform';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import style from './Player.module.css';

function Player() {
  const player = useAudioPlayer();
  const canUpload = player.status === 'idle' || player.status === 'error';

  return (
    <section className={style.player}>
      {player.status === 'error' && (
        <p className={style.error} role="alert">
          {player.error}
        </p>
      )}

      {canUpload && <FileUpload onSelect={player.load} />}

      {player.status === 'loading' && (
        <p className={style.status} role="status">
          Loading…
        </p>
      )}

      {player.buffer && (
        <Waveform
            buffer={player.buffer}
            getCurrentTime={player.getCurrentTime}
            onSeek={player.seek}
        />
      )}

      {player.status === 'ready' && (
        <SoundEditor
          isPlaying={player.isPlaying}
          onPlay={player.play}
          onPause={player.pause}
          onStop={player.stop}
          onVolumeChange={player.setVolume}
        />
      )}
    </section>
  );
}

export default Player;
