// IndexedDB persistence for user-uploaded personal photos, videos, and birthday music

const DB_NAME = 'kavi-sri-birthday-universe';
const STORE_NAME = 'media-blobs';
const DB_VERSION = 1;

interface StoredRecord {
  id: string;
  blob: Blob;
  name: string;
  updatedAt: number;
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open media DB'));
  });
}

export async function saveMemoryBlob(id: string, file: Blob, name?: string): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record: StoredRecord = {
      id,
      blob: file,
      name: name || id,
      updatedAt: Date.now(),
    };
    store.put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to store file'));
    };
  });
}

export async function deleteMemoryBlob(id: string): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to delete file'));
    };
  });
}

export async function clearAllMemoryBlobs(): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to clear media DB'));
    };
  });
}

export async function loadAllMemoryUrls(): Promise<{
  urls: Record<string, string>;
  names: Record<string, string>;
}> {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const records = (req.result || []) as StoredRecord[];
        const urls: Record<string, string> = {};
        const names: Record<string, string> = {};
        for (const rec of records) {
          if (rec?.id && rec?.blob) {
            urls[rec.id] = URL.createObjectURL(rec.blob);
            names[rec.id] = rec.name || rec.id;
          }
        }
        db.close();
        resolve({ urls, names });
      };
      req.onerror = () => {
        db.close();
        resolve({ urls: {}, names: {} });
      };
    });
  } catch {
    return { urls: {}, names: {} };
  }
}
