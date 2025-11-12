import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

const COUNTDOWN_MS = 2000;
const COOLDOWN_MS = 4000;

const stageCopy = {
  armed: {
    title: 'Bom siap meledak!',
    subtitle: 'Dalam hitungan detik semuanya akan bergetar.',
  },
  exploded: {
    title: 'DUARRR!!!',
    subtitle: 'Gelombang kejutnya terasa sampai ke layar Anda.',
  },
};

const formatTime = (ms) => (ms / 1000).toFixed(2);

function App() {
  const [stage, setStage] = useState('armed');
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_MS);
  const fuseAudioRef = useRef(null);
  const explosionAudioRef = useRef(null);

  useEffect(() => {
    const fuse = new Audio('/fuse.wav');
    fuse.loop = true;
    fuse.volume = 0.45;
    fuseAudioRef.current = fuse;

    const blast = new Audio('/duar.mp3');
    blast.volume = 0.95;
    explosionAudioRef.current = blast;

    const unlock = () => {
      fuse.play().catch(() => {});
      document.removeEventListener('pointerdown', unlock);
    };

    document.addEventListener('pointerdown', unlock);

    return () => {
      document.removeEventListener('pointerdown', unlock);
      fuse.pause();
      blast.pause();
    };
  }, []);

  useEffect(() => {
    if (stage !== 'armed') return undefined;

    setTimeLeft(COUNTDOWN_MS);
    let animationFrame;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const remaining = Math.max(COUNTDOWN_MS - elapsed, 0);
      setTimeLeft(remaining);
      if (remaining > 0) {
        animationFrame = requestAnimationFrame(tick);
      } else {
        setStage('exploded');
      }
    };

    animationFrame = requestAnimationFrame(tick);
    fuseAudioRef.current?.play?.().catch(() => {});

    return () => cancelAnimationFrame(animationFrame);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'exploded') return undefined;

    fuseAudioRef.current?.pause();
    if (explosionAudioRef.current) {
      explosionAudioRef.current.currentTime = 0;
      explosionAudioRef.current.play().catch(() => {});
    }

    const timer = setTimeout(() => setStage('armed'), COOLDOWN_MS);
    return () => clearTimeout(timer);
  }, [stage]);

  const handleRearm = useCallback(() => {
    setStage('armed');
  }, []);

  const progress = useMemo(() => {
    if (stage !== 'armed') return 1;
    const ratio = Math.min(Math.max(timeLeft / COUNTDOWN_MS, 0), 1);
    return 1 - ratio;
  }, [stage, timeLeft]);

  const countdownText = stage === 'armed' ? formatTime(timeLeft) : '0.00';
  const status = stageCopy[stage];

  return (
    <main className={`scene scene--${stage}`}>
      <div className='info-panel'>
        <p className='eyebrow'>Mode {stage === 'armed' ? 'ARMED' : 'BOOM'}</p>
        <h1>{status.title}</h1>
        <p className='subtitle'>{status.subtitle}</p>
        <div className='timer-display'>
          <span>{countdownText}</span>
          <small>detik</small>
        </div>
        <div className='bar'>
          <div className='bar__fill' style={{ width: `${progress * 100}%` }} />
        </div>
        <p className='hint'>Ketuk layar sekali jika suara belum terdengar.</p>
        <button
          className='arm-btn'
          onClick={handleRearm}
          disabled={stage === 'armed'}
        >
          Aktifkan lagi
        </button>
      </div>

      <section className='bomb' aria-label='bom raksasa'>
        <div className='bomb__body'>
          <div className='bomb__shine' />
          <div className='bomb__display'>
            {stage === 'armed' ? countdownText : 'BOOM'}
          </div>
        </div>
        <div className='bomb__fuse'>
          <div className='bomb__spark' />
        </div>
        <div className='shockwave' />
        <div className='embers' />
      </section>
    </main>
  );
}

export default App;
