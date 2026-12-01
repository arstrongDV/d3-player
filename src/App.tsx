import Player from './components/layout/Player';
import style from './App.module.css';

function App() {
  return (
    <main className={style.app}>
      <header className={style.header}>
        <h1 className={style.title}>Audio Player</h1>
        <p className={style.subtitle}>Upload a track to see its waveform and play it</p>
      </header>

      <Player />
    </main>
  );
}

export default App;
