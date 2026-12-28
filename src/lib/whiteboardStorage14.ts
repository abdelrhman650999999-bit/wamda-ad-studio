// Whiteboard Cinema Director 15.0 — Unlimited IndexedDB Project & Voice Audio Storage
// Stores large projects with 10+ AI illustrations, logos & voiceover Audio Blobs without hitting localStorage's 5MB limit!

const DB_NAME = "wamda_wb_director_db";
const STORE_NAME = "projects";
const RECORD_KEY = "active_project_v14";
const VOICE_BLOB_KEY = "active_voice_blob_v15";
const LS_FALLBACK_KEY = "wamda_wb_signature_v10";

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveStudioStateIdb14<T>(data: T): Promise<void> {
  const db = await openDb();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(data, RECORD_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
      return;
    } catch {
      // fall through to localStorage
    }
  }
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export async function loadStudioStateIdb14<T>(): Promise<T | null> {
  const db = await openDb();
  if (db) {
    try {
      const res = await new Promise<T | null>((resolve) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
        req.onsuccess = () => resolve((req.result as T) || null);
        req.onerror = () => resolve(null);
      });
      if (res) return res;
    } catch {
      // fall through
    }
  }
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function saveVoiceBlobIdb15(blob: Blob | null): Promise<void> {
  const db = await openDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      if (blob) {
        tx.objectStore(STORE_NAME).put(blob, VOICE_BLOB_KEY);
      } else {
        tx.objectStore(STORE_NAME).delete(VOICE_BLOB_KEY);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function loadVoiceBlobIdb15(): Promise<Blob | null> {
  const db = await openDb();
  if (!db) return null;
  try {
    return await new Promise<Blob | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(VOICE_BLOB_KEY);
      req.onsuccess = () => {
        const val = req.result;
        resolve(val instanceof Blob ? val : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}
