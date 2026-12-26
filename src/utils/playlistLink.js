// base64url: без "+", "/" та "=", які псуються в адресі
export const encodePlaylist = (playlist) => {
  const bytes = new TextEncoder().encode(JSON.stringify(playlist));
  const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  return btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
};

const isText = (value) => typeof value === 'string';

const isSong = (song) =>
  (isText(song?.id) || Number.isFinite(song?.id)) &&
  isText(song.title) &&
  isText(song.artist) &&
  isText(song.audioUrl) &&
  !song.audioUrl.startsWith('blob:');

// Кидає помилку, якщо посилання пошкоджене
export const decodePlaylist = (encoded) => {
  // У старих посиланнях "+" перетворювався на пробіл
  const base64 = encoded
    .replaceAll(' ', '+')
    .replaceAll('-', '+')
    .replaceAll('_', '/');
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!Number.isFinite(data?.id) || !isText(data.name)) {
    throw new Error('Invalid playlist');
  }
  if (!Array.isArray(data.songs)) throw new Error('Invalid playlist');
  return { id: data.id, name: data.name, songs: data.songs.filter(isSong) };
};
