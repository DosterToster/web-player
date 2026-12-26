import { Outlet, useLoaderData, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { usePlayer } from '../../hooks/usePlayer.js';
import {
  deleteUploadedSong,
  saveUploadedSongs,
} from '../../storage/uploads.js';
import { getAudioDuration, parseFileName } from '../../utils/audioFile.js';
import Player from '../Player/index.jsx';
import Sidebar from '../Sidebar/index.jsx';
import MiniPlayer from '../MiniPlayer/index.jsx';
import BottomNav from '../BottomNav/index.jsx';
import { usePlaylists } from '../../context/PlaylistContext.jsx';
import style from './style.module.css';

export default function Layout() {
  const { songs } = useLoaderData();
  const navigate = useNavigate();
  const { importFromUrl, removeSongFromAllPlaylists } = usePlaylists();
  const [showFullPlayer, setShowFullPlayer] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 768
  );

  const sheetRef = useRef(null);

  const [library, setLibrary] = useState(() =>
    Array.isArray(songs) ? songs : []
  );
  const [likedIds, setLikedIds] = useState(() => [
    ...new Set(JSON.parse(localStorage.getItem('likedIds') ?? '[]')),
  ]);
  const [isUploading, setIsUploading] = useState(false);
  const { audioRef, audioProps, currentSong, ...player } = usePlayer(library);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') ?? 'dark';
  });

  useEffect(() => {
    importFromUrl();
  }, [importFromUrl]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleUploadSongs = async (files) => {
    setIsUploading(true);
    const addedAt = Date.now();
    const results = await Promise.all(
      Array.from(files).map(async (file, index) => {
        const audioUrl = URL.createObjectURL(file);
        const duration = await getAudioDuration(audioUrl);
        if (duration === null) {
          URL.revokeObjectURL(audioUrl);
          return { file, song: null };
        }
        const song = {
          id: addedAt + index / 1000, // зберігає порядок вибраних файлів
          ...parseFileName(file.name),
          duration,
          cover: '/завантаження.png',
          audioUrl,
          source: 'upload',
        };
        return { file, song };
      })
    );

    const added = results.filter((r) => r.song);
    const failed = results.filter((r) => !r.song);
    let saved = true;

    if (added.length > 0) {
      try {
        await saveUploadedSongs(added);
      } catch (error) {
        console.error(error);
        saved = false;
      }
      const uploaded = added.map((r) => r.song);
      setLibrary((prev) => [...prev, ...uploaded]);
      player.selectSong(uploaded[0], [...library, ...uploaded]);
    }
    setIsUploading(false);

    if (!saved) {
      alert(
        'Не вдалося зберегти треки (можливо, бракує місця). Вони зникнуть після перезавантаження сторінки.'
      );
    }
    if (failed.length > 0) {
      alert(
        `Не вдалося відкрити: ${failed.map((r) => r.file.name).join(', ')}`
      );
    }
  };

  const handleDeleteUpload = async (song) => {
    if (!window.confirm(`Видалити "${song.title}" з бібліотеки?`)) return;
    try {
      await deleteUploadedSong(song.id);
    } catch (error) {
      console.error(error);
      alert('Не вдалося видалити трек');
      return;
    }
    const remaining = library.filter((s) => s.id !== song.id);
    setLibrary(remaining);
    player.removeSong(song.id, remaining);
    removeSongFromAllPlaylists(song.id);
    if (likedIds.includes(song.id)) handleLike(song.id);
    // Звільняємо файл після того, як плеєр перемкнеться на інший трек
    setTimeout(() => URL.revokeObjectURL(song.audioUrl), 0);
  };

  const handleLike = (id) => {
    const updated = likedIds.includes(id)
      ? likedIds.filter((likedId) => likedId !== id)
      : [...likedIds, id];
    setLikedIds(updated);
    localStorage.setItem('likedIds', JSON.stringify(updated));
  };

  if (!currentSong) return <div>Завантаження...</div>;

  // Лайк завжди береться з likedIds, а не з копії пісні в плейлисті
  const withLike = (song) => ({ ...song, liked: likedIds.includes(song.id) });
  const selectedSong = withLike(currentSong);

  const playerProps = {
    songName: selectedSong.title,
    artistName: selectedSong.artist,
    cover: selectedSong.cover,
    liked: selectedSong.liked,
    onLike: () => handleLike(selectedSong.id),
    onNext: player.next,
    onPrev: player.previous,
    repeat: player.repeat,
    shuffle: player.shuffle,
    onRepeat: player.toggleRepeat,
    onShuffle: player.toggleShuffle,
    isPlaying: player.isPlaying,
    onPlayPause: player.togglePlay,
    volume: player.volume,
    onVolumeChange: player.changeVolume,
    onToggleMute: player.toggleMute,
    timeStore: player.timeStore,
    onSeek: player.seek,
    onNavigate: (path) => {
      setShowFullPlayer(false);
      navigate(path);
    },
  };

  // Плеєр плавно з'їжджає вниз і лише потім закривається
  const closeFullPlayer = () => {
    if (sheetRef.current) sheetRef.current.style.translate = '0 100%';
    setTimeout(() => setShowFullPlayer(false), 200);
  };

  return (
    <div className='container app'>
      <audio ref={audioRef} {...audioProps} />

      {/* Десктоп плеєр */}
      <div className={style.desktop_player}>
        <Player {...playerProps} />
      </div>

      {/* Мобільний повний плеєр */}
      {showFullPlayer && (
        <div className={style.mobile_player} ref={sheetRef}>
          <button
            className={style.handle}
            aria-label='Згорнути плеєр'
            onClick={closeFullPlayer}
          />
          <Player
            {...playerProps}
            onSwipeDown={closeFullPlayer}
            sheetRef={sheetRef}
          />
        </div>
      )}

      <div className={style.content}>
        <Outlet
          context={{
            songs: library.map(withLike),
            selectedSong,
            setSelectedSong: player.selectSong,
            onUploadSongs: handleUploadSongs,
            onDeleteUpload: handleDeleteUpload,
            isUploading,
            isPlaying: player.isPlaying,
            theme,
            setTheme,
          }}
        />
      </div>

      <Sidebar />

      {/* Мобільний міні-плеєр і навігація */}
      <div className={style.mobile_bottom}>
        <MiniPlayer
          song={selectedSong}
          isPlaying={player.isPlaying}
          onPlayPause={player.togglePlay}
          onNext={player.next}
          onPrev={player.previous}
          onClick={() => setShowFullPlayer(true)}
        />
        <BottomNav />
      </div>
    </div>
  );
}
