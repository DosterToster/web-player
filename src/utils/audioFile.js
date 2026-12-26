// "Виконавець - Назва.mp3" → { artist, title }
export const parseFileName = (name) => {
  const fileName = name.replace(/\.[^/.]+$/, '').trim();
  const [artist, ...rest] = fileName.split(' - ');
  const title = rest.join(' - ').trim();
  if (!title) return { title: fileName, artist: 'Невідомий виконавець' };
  return { title, artist: artist.trim() || 'Невідомий виконавець' };
};

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return '—';
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

// null — браузер не може відтворити цей файл
export const getAudioDuration = (src) =>
  new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => resolve(formatDuration(audio.duration));
    audio.onerror = () => resolve(null);
    audio.src = src;
  });
