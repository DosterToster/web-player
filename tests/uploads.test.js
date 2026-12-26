import 'fake-indexeddb/auto';
import { beforeAll, expect, it } from 'vitest';
import {
  deleteUploadedSong,
  getUploadedSongs,
  saveUploadedSongs,
} from '../src/storage/uploads.js';

beforeAll(() => {
  let count = 0;
  URL.createObjectURL = () => `blob:new-${++count}`;
});

const entry = (id, title) => ({
  song: { id, title, audioUrl: 'blob:old', source: 'upload' },
  file: new Blob(['audio']),
});

it('зберігає треки, повертає їх по порядку та видаляє', async () => {
  expect(await getUploadedSongs()).toEqual([]);

  await saveUploadedSongs([entry(2, 'Другий'), entry(1, 'Перший')]);
  const songs = await getUploadedSongs();
  expect(songs.map((s) => s.title)).toEqual(['Перший', 'Другий']);
  // Старе blob-посилання після перезавантаження не діє
  expect(songs[0].audioUrl).toMatch(/^blob:new-/);
  expect(songs[0]).not.toHaveProperty('file');

  await deleteUploadedSong(1);
  expect((await getUploadedSongs()).map((s) => s.id)).toEqual([2]);
});
