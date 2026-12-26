// Завантажені користувачем треки: сам файл і його дані лежать в IndexedDB
const DB_NAME = 'web-player';
const STORE = 'uploads';

let dbPromise = null;

const openDb = () => {
  dbPromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch((error) => {
    dbPromise = null;
    throw error;
  });
  return dbPromise;
};

const run = async (mode, action) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    transaction.oncomplete = () => resolve(request?.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};

export async function getUploadedSongs() {
  try {
    const records = await run('readonly', (store) => store.getAll());
    return records
      .sort((a, b) => a.id - b.id)
      .map(({ file, ...song }) => ({
        ...song,
        audioUrl: URL.createObjectURL(file),
      }));
  } catch (error) {
    console.error('Не вдалося прочитати завантажені треки', error);
    return [];
  }
}

// entries: [{ song, file }]
export async function saveUploadedSongs(entries) {
  await run('readwrite', (store) => {
    entries.forEach(({ song, file }) => {
      // blob-посилання діє лише до перезавантаження, тому його не зберігаємо
      const record = { ...song, file };
      delete record.audioUrl;
      store.put(record);
    });
  });
  // Просимо браузер не видаляти музику, коли бракує місця
  navigator.storage?.persist?.().catch(() => {});
}

export const deleteUploadedSong = (id) =>
  run('readwrite', (store) => store.delete(id));
