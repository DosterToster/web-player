import { useRef } from 'react';
import { Play, Pause, SkipForward } from 'lucide-react';
import { useSwipe } from '../../hooks/useSwipe.js';
import style from './style.module.css';

export default function MiniPlayer({
  song,
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  onClick,
}) {
  const rootRef = useRef(null);
  const swipe = useSwipe(
    { left: onNext, right: onPrev, up: onClick },
    { xRef: rootRef }
  );

  return (
    <div
      ref={rootRef}
      className={style.mini_player}
      onClick={onClick}
      {...swipe}
    >
      <img src={song.cover} alt={song.title} className={style.cover} />
      <div className={style.info}>
        <span className={style.title}>{song.title}</span>
        <span className={style.artist}>{song.artist}</span>
      </div>
      <div className={style.controls}>
        <button
          className={style.btn}
          aria-label={isPlaying ? 'Пауза' : 'Грати'}
          onClick={(e) => {
            e.stopPropagation();
            onPlayPause();
          }}
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button
          className={style.btn}
          aria-label='Наступна'
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
        >
          <SkipForward size={20} />
        </button>
      </div>
    </div>
  );
}
