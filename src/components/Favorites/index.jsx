import { useOutletContext } from 'react-router-dom';
import style from './style.module.css';

export default function Favorites() {
  const { songs, selectedSong, setSelectedSong, isPlaying } =
    useOutletContext();
  const favorites = songs.filter((s) => s.liked);

  return (
    <div className={style.favorites}>
      <h2>Улюблені</h2>
      {favorites.length === 0 ? (
        <p className={style.empty}>Немає вподобаних пісень ❤️</p>
      ) : (
        <>
          <div className={style.header}>
            <span />
            <span>Назва</span>
            <span>Виконавець</span>
            <span className={style.duration}>Час</span>
          </div>
          <ul className={style.list}>
            {favorites.map((song) => (
              <li
                key={song.id}
                onClick={() => setSelectedSong(song, favorites)}
                className={song.id === selectedSong?.id ? style.active : ''}
              >
                <div className={style.cover}>
                  <img src={song.cover} alt={song.title} />
                  {song.id === selectedSong?.id && (
                    <div
                      className={`${style.bars} ${!isPlaying ? style.paused : ''}`}
                    >
                      <span />
                      <span />
                      <span />
                    </div>
                  )}
                </div>
                <span className={style.title}>{song.title}</span>
                <span className={style.artist}>{song.artist}</span>
                <span className={style.duration}>{song.duration}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
