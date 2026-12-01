import { useCallback, useState, useRef, type ChangeEvent } from 'react';
import FileUpload from '../FileUpload';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import style from './Player.module.css';
import SoundEditor from '../SoundEditor';

function Player() {
  const player = useAudioPlayer()

  const togglePlayer = useCallback(
    (type: string) => () => {
      if (type === 'play') {
        player.play();
      } else if (type === 'stop') {
        player.pause();
      } else {
        player.stop();
      }
    },
    []
  );

  return (
    <div style={{ width: '100%' }}>
      {player.status === 'idle' && <FileUpload onSelect={player.load} />} 
      
      {player.status == 'loading' && <p>Loading...</p>}
      {player.status == 'error' && <p>{player.error}</p>}

      <div style={{ width: '100%', height: '392px' }} id="waveContainer" />

      {player.status == 'ready' && (
        <SoundEditor onVolumeChange={player.setVolume} togglePlayer={togglePlayer} />
      )}
    </div>
  );
}

export default Player;