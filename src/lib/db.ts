export type StoredAttempt = {
  id?: number;
  name: string;
  createdAt: number;
  tokens: string[];
  videoType: string;
  videoBytes: ArrayBuffer;
};

const DB_NAME = 'SignAll-db';
const DB_VERSION = 1;
const STORE = 'attempts';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const os = db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
        os.createIndex('by_name', 'name', { unique: false });
        os.createIndex('by_createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveAttempt(attempt: Omit<StoredAttempt, 'id'>): Promise<number> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const req = store.add(attempt);
    req.onsuccess = () => resolve(req.result as number);
    req.onerror = () => reject(req.error);
  });
}

export async function listAttempts(name?: string): Promise<StoredAttempt[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const out: StoredAttempt[] = [];
    const source = name ? store.index('by_name').openCursor(IDBKeyRange.only(name)) : store.openCursor();
    source.onsuccess = (e: any) => {
      const cursor: IDBCursorWithValue | null = e.target.result;
      if (!cursor) { resolve(out); return; }
      out.push(cursor.value as StoredAttempt);
      cursor.continue();
    };
    source.onerror = () => reject(source.error);
  });
}

export async function clearAllAttempts(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}


