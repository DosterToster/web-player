import { useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Trash2, UploadCloud } from 'lucide-react';
import style from './style.module.css';

export default function Download() {
  const { songs, onUploadSongs, onDeleteUpload, isUploading } =
    useOutletContext();
  const uploads = songs.filter((s) => s.source === 'upload');
  const inputRef = useRef(null);

  const handleUpload = (event) => {
    const files = event.target.files;
    if (files?.length) {
      onUploadSongs(files);
      event.target.value = '';
    }
  };

  return (
    <div className={style.download}>
      <div className={style.header}>
        <div>
          <h2>Моя музика</h2>
          <p>Додайте аудіофайли до своєї бібліотеки.</p>
        </div>
        <button
          type='button'
          className={style.upload_btn}
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
        >
          <UploadCloud size={18} />
          {isUploading ? 'Додаємо...' : 'Додати музику'}
        </button>
      </div>

      <input
        ref={inputRef}
        type='file'
        accept='audio/*'
        multiple
        onChange={handleUpload}
        className={style.upload_input}
      />

      <div className={style.info_box}>
        <p>
          Виберіть один або кілька аудіофайлів для додавання. Ім'я файлу буде
          використане як назва треку та виконавець, якщо воно має формат{' '}
          <strong>Виконавець - Назва</strong>.
        </p>
      </div>

      {uploads.length > 0 && (
        <ul className={style.uploads}>
          {uploads.map((song) => (
            <li key={song.id} className={style.upload_item}>
              <div className={style.upload_info}>
                <span className={style.upload_title}>{song.title}</span>
                <span className={style.upload_artist}>{song.artist}</span>
              </div>
              <span className={style.upload_artist}>{song.duration}</span>
              <button
                type='button'
                className={style.delete_btn}
                aria-label={`Видалити ${song.title}`}
                onClick={() => onDeleteUpload(song)}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
