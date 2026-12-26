import { describe, expect, it } from 'vitest';
import { parseFileName } from '../src/utils/audioFile.js';
import { countSongs } from '../src/utils/plural.js';
import { decodePlaylist, encodePlaylist } from '../src/utils/playlistLink.js';

describe('parseFileName', () => {
  it.each([
    ['Underworld - Rez.mp3', 'Underworld', 'Rez'],
    ['Band - Song - Live.mp3', 'Band', 'Song - Live'],
    ['demo.v2.wav', 'Невідомий виконавець', 'demo.v2'],
    [' - Song.mp3', 'Невідомий виконавець', '- Song'],
  ])('%s', (name, artist, title) => {
    expect(parseFileName(name)).toEqual({ artist, title });
  });
});

describe('countSongs', () => {
  it.each([
    [0, '0 пісень'],
    [1, '1 пісня'],
    [3, '3 пісні'],
    [5, '5 пісень'],
    [11, '11 пісень'],
    [21, '21 пісня'],
  ])('%i', (count, text) => {
    expect(countSongs(count)).toBe(text);
  });
});

describe('посилання на плейлист', () => {
  const song = {
    id: 1,
    title: 'Spiders',
    artist: 'Ashbury Heights',
    audioUrl: '/a.mp3',
  };
  // Символи, які в base64 дають "+" та "/"
  const playlist = { id: 7, name: 'Рок ~ο>>>???ÿÿ', songs: [song] };
  const oldEncode = (data) =>
    btoa(
      String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data)))
    );

  it('кодується без символів, які псуються в адресі', () => {
    expect(encodePlaylist(playlist)).toMatch(/^[\w-]+$/);
  });

  it('відновлюється без втрат', () => {
    expect(decodePlaylist(encodePlaylist(playlist))).toEqual(playlist);
  });

  it('старий формат читається, навіть якщо "+" став пробілом', () => {
    const old = oldEncode(playlist);
    expect(old).toContain('+');
    expect(decodePlaylist(old.replaceAll('+', ' '))).toEqual(playlist);
  });

  it('відкидає пісні з локальними файлами та без потрібних полів', () => {
    const songs = [song, { ...song, audioUrl: 'blob:x' }, { id: 2 }, null];
    expect(decodePlaylist(oldEncode({ ...playlist, songs })).songs).toEqual([
      song,
    ]);
  });

  it.each(['%%%', btoa('null'), btoa('{"id":1}'), btoa('{"id":1,"name":"a"}')])(
    'не приймає пошкоджене посилання %s',
    (encoded) => {
      expect(() => decodePlaylist(encoded)).toThrow();
    }
  );
});
