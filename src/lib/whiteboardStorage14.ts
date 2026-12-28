// Whiteboard Cinema Director 14.0 — Unlimited IndexedDB Project Storage (Fix #6)
// Stores large projects with 10+ AI illustrations & logos without hitting localStorage's 5MB limit!

const DB_NAME = "wamda_wb_director_db";
const STORE_NAME = "projects";
const RECORD_KEY = "active_project_v14";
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
