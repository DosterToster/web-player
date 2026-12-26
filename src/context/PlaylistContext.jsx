import { createContext, useContext, useState } from 'react';
import { decodePlaylist, encodePlaylist } from '../utils/playlistLink.js';

export const PlaylistContext = createContext(null);

export function usePlaylists() {
  return useContext(PlaylistContext);
}

export function PlaylistProvider({ children }) {
  const [playlists, setPlaylists] = useState(() => {
    return JSON.parse(localStorage.getItem('playlists') ?? '[]');
  });

  const savePlaylists = (updated) => {
    setPlaylists(updated);
    localStorage.setItem('playlists', JSON.stringify(updated));
  };

  const createPlaylist = (name) => {
    const newPlaylist = { id: Date.now(), name, songs: [] };
    savePlaylists([...playlists, newPlaylist]);
  };

  const deletePlaylist = (id) => {
    savePlaylists(playlists.filter((p) => p.id !== id));
  };

  const renamePlaylist = (id, name) => {
    savePlaylists(playlists.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const addSongToPlaylist = (playlistId, song) => {
    savePlaylists(
      playlists.map((p) => {
        if (p.id !== playlistId) return p;
        if (p.songs.find((s) => s.id === song.id)) return p;
        return { ...p, songs: [...p.songs, song] };
      })
    );
  };

  const removeSongFromPlaylist = (playlistId, songId) => {
    savePlaylists(
      playlists.map((p) =>
        p.id === playlistId
          ? { ...p, songs: p.songs.filter((s) => s.id !== songId) }
          : p
      )
    );
  };

  const removeSongFromAllPlaylists = (songId) => {
    savePlaylists(
      playlists.map((p) => ({
        ...p,
        songs: p.songs.filter((s) => s.id !== songId),
      }))
    );
  };

  const sharePlaylist = async (playlist) => {
    // Завантажені файли є лише на цьому пристрої, поділитися ними не можна
    const songs = playlist.songs.filter((s) => s.source !== 'upload');
    const skipped = playlist.songs.length - songs.length;
    const encoded = encodePlaylist({ ...playlist, songs });
    const url = `${window.location.origin}?playlist=${encoded}`;
    const note =
      skipped > 0
        ? ` Власних завантажених треків не додано: ${skipped}, вони є лише на цьому пристрої.`
        : '';
    try {
      await navigator.clipboard.writeText(url);
      alert(`Посилання скопійовано!${note}`);
    } catch {
      window.prompt(`Скопіюйте посилання.${note}`, url);
    }
  };

  const importFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get('playlist');
    if (!encoded) return;
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname
    );
    try {
      const playlist = decodePlaylist(encoded);
      if (playlists.some((p) => p.id === playlist.id)) {
        alert(`Плейлист "${playlist.name}" уже є у вашій бібліотеці`);
        return;
      }
      savePlaylists([...playlists, playlist]);
      alert(`Плейлист "${playlist.name}" імпортовано!`);
    } catch (error) {
      console.error('Невірний формат плейлиста', error);
      alert('Не вдалося імпортувати плейлист: посилання пошкоджене');
    }
  };

  return (
    <PlaylistContext.Provider
      value={{
        playlists,
        createPlaylist,
        deletePlaylist,
        renamePlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        removeSongFromAllPlaylists,
        sharePlaylist,
        importFromUrl,
      }}
    >
      {children}
    </PlaylistContext.Provider>
  );
}
