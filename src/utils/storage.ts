import { ChristmasFrame, SavedCreation } from '../types';

const DB_NAME = 'navidad_marco_db';
const DB_VERSION = 1;
const STORE_CREATIONS = 'creations';
const STORE_FRAMES = 'custom_frames';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_CREATIONS)) {
        db.createObjectStore(STORE_CREATIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_FRAMES)) {
        db.createObjectStore(STORE_FRAMES, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function listSavedCreations(): Promise<SavedCreation[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_CREATIONS, 'readonly');
      const req = tx.objectStore(STORE_CREATIONS).getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedCreation[]).sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveCreation(creation: SavedCreation): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CREATIONS, 'readwrite');
    tx.objectStore(STORE_CREATIONS).put(creation);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCreation(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CREATIONS, 'readwrite');
    tx.objectStore(STORE_CREATIONS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listCustomFrames(): Promise<ChristmasFrame[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FRAMES, 'readonly');
      const req = tx.objectStore(STORE_FRAMES).getAll();
      req.onsuccess = () => resolve(req.result as ChristmasFrame[]);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveCustomFrame(frame: ChristmasFrame): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_FRAMES, 'readwrite');
    tx.objectStore(STORE_FRAMES).put(frame);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCustomFrame(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_FRAMES, 'readwrite');
    tx.objectStore(STORE_FRAMES).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
