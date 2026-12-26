import {
  Heart,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useSwipe } from '../../hooks/useSwipe.js';
import style from './style.module.css';
import { animate } from 'animejs';

const formatTime = (seconds) => {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

function ProgressBar({ timeStore, onSeek }) {
  const { currentTime, duration } = useSyncExternalStore(
    timeStore.subscribe,
    timeStore.get
  );

  return (
    <div className={style.progress_bar}>
      <input
        type='range'
        aria-label='Позиція'
        min={0}
        max={duration}
        step='any'
        value={currentTime}
        onChange={(e) => onSeek(parseFloat(e.target.value))}
      />
      <div className={style.times}>
        <span>{formatTime(currentTime)}</span>
        <span>-{formatTime(duration - currentTime)}</span>
      </div>
    </div>
  );
}

export default function Player({
  songName,
  artistName,
  cover,
  onNext,
  onPrev,
  liked,
  onLike,
  repeat,
  shuffle,
  onRepeat,
  onShuffle,
  isPlaying,
  onPlayPause,
  volume,
  onVolumeChange,
  onToggleMute,
  timeStore,
  onSeek,
  onNavigate,
  onSwipeDown,
  sheetRef,
}) {
  const [showMenu, setShowMenu] = useState(false);
  const coverRef = useRef(null);
  const coverImgRef = useRef(null);
  const swipe = useSwipe(
    { left: onNext, right: onPrev, down: onSwipeDown },
    { xRef: coverImgRef, yRef: sheetRef }
  );
  const titleInnerRef = useRef(null);
  const titleRef = useRef(null);
  const playBtnRef = useRef(null);
  const pulseAnim = useRef(null);
  const scrollAnim = useRef(null);

  useEffect(() => {
    if (!coverRef.current) return;
    animate(coverRef.current, {
      opacity: [0, 1],
      scale: [0.92, 1],
      duration: 400,
      easing: 'easeOutCubic',
    });
  }, [cover]);

  useEffect(() => {
    if (!playBtnRef.current) return;
    if (pulseAnim.current) {
      pulseAnim.current.pause();
      pulseAnim.current = null;
      animate(playBtnRef.current, { scale: 1, duration: 150 });
    }
    if (isPlaying) {
      pulseAnim.current = animate(playBtnRef.current, {
        scale: [1, 1.15, 1],
        duration: 900,
        easing: 'easeInOutSine',
        loop: true,
      });
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!titleRef.current || !titleInnerRef.current) return;
    if (scrollAnim.current) {
      scrollAnim.current.pause();
      scrollAnim.current = null;
    }
    titleInnerRef.current.style.transform = 'translateX(0px)';
    const containerWidth = titleRef.current.offsetWidth;
    const textWidth = titleInnerRef.current.scrollWidth;
    const overflow = textWidth - containerWidth;
    if (overflow > 0) {
      const timeout = setTimeout(() => {
        scrollAnim.current = animate(titleInnerRef.current, {
          translateX: [0, -overflow - 20],
          duration: overflow * 35,
          easing: 'linear',
          loop: true,
          loopDelay: 1200,
          delay: 800,
        });
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [songName]);

  useEffect(() => {
    if (!showMenu) return;
    const handler = () => setShowMenu(false);
    const timeout = setTimeout(() => {
      document.addEventListener('click', handler);
    }, 0);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener('click', handler);
    };
  }, [showMenu]);

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div className={style.player}>
      <div className={style.cover_wrap} ref={coverRef} {...swipe}>
        <img
          ref={coverImgRef}
          src={cover}
          alt={`Обкладинка: ${songName}`}
          draggable={false}
          className={style.cover_img}
        />
      </div>

      <div className={style.meta} {...swipe}>
        <div className={style.text}>
          <div className={style.title} ref={titleRef}>
            <span className={style.title_inner} ref={titleInnerRef}>
              {songName}
            </span>
          </div>
          <div className={style.artist_wrap}>
            <span
              className={style.artist}
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu((prev) => !prev);
              }}
            >
              {artistName}
            </span>
            {showMenu && (
              <div className={style.menu}>
                <button
                  onClick={() => {
                    onNavigate(`/artist/${encodeURIComponent(artistName)}`);
                    setShowMenu(false);
                  }}
                >
                  Перейти до виконавця
                </button>
              </div>
            )}
          </div>
        </div>
        <button
          onClick={onLike}
          className={`${style.like_btn} ${liked ? style.on : ''}`}
          aria-label='Подобається'
          aria-pressed={liked}
        >
          <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <ProgressBar timeStore={timeStore} onSeek={onSeek} />

      <div className={style.controls}>
        <button
          onClick={onShuffle}
          className={`${style.side_btn} ${shuffle ? style.on : ''}`}
          aria-label='Перемішати'
          aria-pressed={shuffle}
        >
          <Shuffle size={20} />
        </button>
        <button
          onClick={onPrev}
          aria-label='Попередня'
          className={style.nav_btn}
        >
          <SkipBack size={28} />
        </button>
        <button
          ref={playBtnRef}
          onClick={onPlayPause}
          aria-label={isPlaying ? 'Пауза' : 'Грати'}
          className={style.play_btn}
        >
          {isPlaying ? <Pause size={28} /> : <Play size={28} />}
        </button>
        <button
          onClick={onNext}
          aria-label='Наступна'
          className={style.nav_btn}
        >
          <SkipForward size={28} />
        </button>
        <button
          onClick={onRepeat}
          className={`${style.side_btn} ${repeat ? style.on : ''}`}
          aria-label='Повторювати'
          aria-pressed={repeat}
        >
          <Repeat size={20} />
        </button>
      </div>

      <div className={style.volume}>
        <button
          className={style.volume_btn}
          aria-label={volume === 0 ? 'Увімкнути звук' : 'Вимкнути звук'}
          onClick={onToggleMute}
        >
          <VolumeIcon size={16} />
        </button>
        <input
          type='range'
          aria-label='Гучність'
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className={style.volume_slider}
        />
      </div>
    </div>
  );
}
