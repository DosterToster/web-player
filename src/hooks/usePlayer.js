import { useEffect, useRef, useState } from 'react';

const readNumber = (key, fallback) => {
  const value = parseFloat(localStorage.getItem(key));
  return Number.isFinite(value) ? value : fallback;
};

const shuffleList = (list) => {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

// Поточна пісня йде першою, решта — у випадковому порядку
const shuffleFrom = (song, list) => [
  song,
  ...shuffleList(list.filter((s) => s.id !== song.id)),
];

// Час відтворення живе поза станом React, щоб кілька разів на секунду
// перемальовувався лише прогрес-бар, а не весь застосунок
const createTimeStore = () => {
  let snapshot = { currentTime: 0, duration: 0 };
  const listeners = new Set();
  return {
    get: () => snapshot,
    set: (next) => {
      snapshot = { ...snapshot, ...next };
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};

const getInitialState = (library) => {
  const lastId = localStorage.getItem('lastSongId');
  const last = library.find((s) => String(s.id) === lastId);
  return {
    song: last ?? library[0] ?? null,
    startAt: last ? readNumber('currentTime', 0) : 0,
  };
};

// Єдине джерело правди для відтворення: один <audio>, одна черга
export function usePlayer(library) {
  const [initial] = useState(() => getInitialState(library));
  const [currentSong, setCurrentSong] = useState(initial.song);
  const [queue, setQueue] = useState(library); // порядок списку
  const [order, setOrder] = useState(library); // порядок відтворення
  const [isPlaying, setIsPlaying] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [volume, setVolume] = useState(() =>
    Math.min(1, Math.max(0, readNumber('volume', 1)))
  );
  const [prevVolume, setPrevVolume] = useState(1);
  const [timeStore] = useState(createTimeStore);

  const audioRef = useRef(null);
  const shouldPlay = useRef(false);
  const startAt = useRef(initial.startAt);

  const songId = currentSong?.id;
  const audioUrl = currentSong?.audioUrl;

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (songId !== undefined) localStorage.setItem('lastSongId', songId);
  }, [songId]);

  const stop = () => {
    shouldPlay.current = false;
    setIsPlaying(false);
  };

  const play = () => {
    shouldPlay.current = true;
    audioRef.current?.play().catch((error) => {
      // AbortError — трек змінили до початку відтворення, це не помилка
      if (error.name !== 'AbortError') stop();
    });
  };

  // Після зміни треку продовжуємо грати, якщо музика вже грала
  useEffect(() => {
    if (!shouldPlay.current) return;
    audioRef.current?.play().catch((error) => {
      if (error.name === 'AbortError') return;
      shouldPlay.current = false;
      setIsPlaying(false);
    });
  }, [songId, audioUrl]);

  const seek = (time) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    timeStore.set({ currentTime: time });
  };

  const changeSong = (song) => {
    if (song.id === currentSong?.id) return;
    startAt.current = 0;
    localStorage.removeItem('currentTime');
    timeStore.set({ currentTime: 0, duration: 0 });
    setCurrentSong(song);
  };

  const selectSong = (song, list = library) => {
    setQueue(list);
    setOrder(shuffle ? shuffleFrom(song, list) : list);
    changeSong(song);
  };

  const goTo = (song) => {
    if (!song) return;
    if (song.id !== currentSong.id) {
      changeSong(song);
      return;
    }
    // У черзі одна пісня — починаємо її спочатку
    seek(0);
    if (shouldPlay.current) play();
  };

  const next = () => {
    const index = order.findIndex((s) => s.id === currentSong.id);
    if (index < order.length - 1) {
      goTo(order[index + 1]);
      return;
    }
    if (!shuffle) {
      goTo(order[0]);
      return;
    }
    // Коло завершено: перемішуємо знову, не повторюючи трек двічі поспіль
    const others = shuffleList(queue.filter((s) => s.id !== currentSong.id));
    if (others.length === 0) {
      goTo(currentSong);
      return;
    }
    const [first, ...rest] = others;
    setOrder([first, ...shuffleList([currentSong, ...rest])]);
    goTo(first);
  };

  const previous = () => {
    const index = order.findIndex((s) => s.id === currentSong.id);
    goTo(index > 0 ? order[index - 1] : order[order.length - 1]);
  };

  // Прибирає видалену пісню з черги; remaining — бібліотека вже без неї
  const removeSong = (id, remaining) => {
    const index = order.findIndex((s) => s.id === id);
    const rest = order.filter((s) => s.id !== id);
    setQueue(rest.length > 0 ? queue.filter((s) => s.id !== id) : remaining);
    setOrder(rest.length > 0 ? rest : remaining);
    if (currentSong.id !== id) return;
    const replacement = rest[index] ?? rest[0] ?? remaining[0];
    if (replacement) changeSong(replacement);
  };

  const togglePlay = () => {
    if (isPlaying) audioRef.current?.pause();
    else play();
  };

  const toggleShuffle = () => {
    setOrder(shuffle ? queue : shuffleFrom(currentSong, queue));
    setShuffle(!shuffle);
  };

  const changeVolume = (value) => {
    setVolume(value);
    localStorage.setItem('volume', value);
  };

  const toggleMute = () => {
    if (volume > 0) {
      setPrevVolume(volume);
      setVolume(0);
    } else {
      setVolume(prevVolume);
    }
  };

  const audioProps = {
    src: audioUrl,
    onPlay: () => {
      shouldPlay.current = true;
      setIsPlaying(true);
    },
    onPause: (e) => {
      // Браузер надсилає pause і в кінці треку, але це не зупинка
      if (!e.target.ended) stop();
    },
    onError: stop,
    onTimeUpdate: (e) => {
      const { currentTime } = e.target;
      timeStore.set({ currentTime });
      if (Math.floor(currentTime) % 5 === 0) {
        localStorage.setItem('currentTime', currentTime);
      }
    },
    onLoadedMetadata: (e) => {
      timeStore.set({ duration: e.target.duration });
      if (startAt.current > 0) {
        seek(startAt.current);
        startAt.current = 0;
      }
    },
    onEnded: () => {
      if (repeat) goTo(currentSong);
      else next();
    },
  };

  return {
    audioRef,
    audioProps,
    currentSong,
    isPlaying,
    repeat,
    shuffle,
    volume,
    timeStore,
    selectSong,
    removeSong,
    next,
    previous,
    togglePlay,
    toggleRepeat: () => setRepeat((prev) => !prev),
    toggleShuffle,
    changeVolume,
    toggleMute,
    seek,
  };
}
