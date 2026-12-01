import { useCallback, useState, useRef, type ChangeEvent } from 'react';
import FileUpload from '../FileUpload';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import style from './Player.module.css';
import SoundEditor from '../SoundEditor';
import Waveform from '../Waveform';

function Player() {
  const player = useAudioPlayer()

  return (
    <div style={{ width: '100%' }}>
      {player.status === 'idle' && <FileUpload onSelect={player.load} />} 
      
      {player.status == 'loading' && <p>Loading...</p>}
      {player.status == 'error' && <p>{player.error}</p>}

      {/* <div style={{ width: '100%', height: '392px' }} id="waveContainer" /> */}
      {player.buffer && <Waveform buffer={player.buffer} />}

      {player.status == 'ready' && (
        <SoundEditor
          isPlaying={player.isPlaying}
          onPlay={player.play}
          onPause={player.pause}
          onStop={player.stop}
          onVolumeChange={player.setVolume}
        />
      )}
    </div>
  );
}

export default Player;