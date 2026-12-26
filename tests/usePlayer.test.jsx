import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { usePlayer } from '../src/hooks/usePlayer.js';

const songs = [1, 2, 3, 4].map((id) => ({
  id,
  title: `Song ${id}`,
  audioUrl: `/${id}.mp3`,
}));

let player;

function Harness({ library }) {
  const { audioRef, audioProps, ...rest } = usePlayer(library);
  useEffect(() => {
    player = rest;
  });
  return <audio ref={audioRef} {...audioProps} />;
}

const setup = (library = songs) =>
  render(<Harness library={library} />).container.querySelector('audio');
const currentId = () => player.currentSong.id;
const run = (action) => act(async () => action());

// Браузер у кінці треку надсилає спершу pause, а потім ended
const finishTrack = async (audio) => {
  Object.defineProperty(audio, 'ended', { value: true, configurable: true });
  await run(() => {
    fireEvent.pause(audio);
    fireEvent.ended(audio);
  });
  delete audio.ended;
};

beforeEach(() => {
  localStorage.clear();
  // jsdom не вміє відтворювати звук
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(
    async function () {
      fireEvent.play(this);
    }
  );
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function () {
    fireEvent.pause(this);
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('після кінця треку грає наступний', async () => {
  const audio = setup();
  await run(() => player.togglePlay());
  HTMLMediaElement.prototype.play.mockClear();
  await finishTrack(audio);
  expect(currentId()).toBe(2);
  expect(player.isPlaying).toBe(true);
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
});

it('на паузі перемикання треку не вмикає музику', async () => {
  setup();
  await run(() => player.next());
  expect(currentId()).toBe(2);
  expect(player.isPlaying).toBe(false);
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
});

it('повтор лишає той самий трек', async () => {
  const audio = setup();
  await run(() => player.toggleRepeat());
  await run(() => player.togglePlay());
  await finishTrack(audio);
  expect(currentId()).toBe(1);
  expect(player.isPlaying).toBe(true);
});

it('next і previous ідуть по відкритому списку та замикаються в коло', async () => {
  setup();
  const playlist = [songs[3], songs[1]];
  await run(() => player.selectSong(playlist[0], playlist));
  await run(() => player.next());
  expect(currentId()).toBe(2);
  await run(() => player.next());
  expect(currentId()).toBe(4);
  await run(() => player.previous());
  expect(currentId()).toBe(2);
});

it('shuffle проходить усі пісні без повторів', async () => {
  setup();
  await run(() => player.toggleShuffle());
  const seen = [currentId()];
  for (let i = 1; i < songs.length; i++) {
    await run(() => player.next());
    seen.push(currentId());
  }
  expect([...seen].sort()).toEqual([1, 2, 3, 4]);
  await run(() => player.next());
  expect(currentId()).not.toBe(seen.at(-1));
});

it('видалення поточної пісні перемикає на наступну', async () => {
  setup();
  await run(() => player.next());
  await run(() =>
    player.removeSong(
      2,
      songs.filter((s) => s.id !== 2)
    )
  );
  expect(currentId()).toBe(3);
  await run(() => player.previous());
  expect(currentId()).toBe(1);
});

it('відновлює останню пісню, позицію та гучність', () => {
  localStorage.setItem('lastSongId', '3');
  localStorage.setItem('currentTime', '42');
  localStorage.setItem('volume', '0.2');
  const audio = setup();
  fireEvent.loadedMetadata(audio);
  expect(currentId()).toBe(3);
  expect(audio.currentTime).toBe(42);
  expect(audio.volume).toBe(0.2);
});
