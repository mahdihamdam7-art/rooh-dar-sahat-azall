// IndexedDB storage (browser only). Records live in one store indexed by kind; media blobs in another.
import { type Rec, type RecordKind } from "./schema";

const DB_NAME = "heyrat-rooh";
export const DB_VERSION = 1;
const RECORDS = "records";
const MEDIA = "media";

export interface MediaItem {
  key: string;
  blob: Blob;
  name: string;
  type: string;
}

let dbPromise: Promise<IDBDatabase> | null = null;
export const changes = new EventTarget();
function notify() {
  changes.dispatchEvent(new Event("change"));
}

export function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(RECORDS)) {
        const s = db.createObjectStore(RECORDS, { keyPath: "id" });
        s.createIndex("kind", "kind");
      }
      if (!db.objectStoreNames.contains(MEDIA)) db.createObjectStore(MEDIA, { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error ?? new Error("IndexedDB در دسترس نیست"));
    };
  });
  return dbPromise;
}

function wrap<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => {
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}
async function store(name: string, mode: IDBTransactionMode) {
  const db = await openDB();
  return db.transaction(name, mode).objectStore(name);
}

export async function getAll(kind?: RecordKind): Promise<Rec[]> {
  const s = await store(RECORDS, "readonly");
  const list = await wrap<Rec[]>(kind ? s.index("kind").getAll(kind) : s.getAll());
  return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
export async function getRecord(id: string): Promise<Rec | undefined> {
  const s = await store(RECORDS, "readonly");
  return wrap<Rec | undefined>(s.get(id));
}
export async function putRecord(r: Rec, touch = true): Promise<Rec> {
  const rec = touch ? { ...r, updatedAt: new Date().toISOString() } : r;
  const s = await store(RECORDS, "readwrite");
  await wrap(s.put(rec));
  notify();
  return rec;
}
export async function putMany(list: Rec[]): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(RECORDS, "readwrite");
  for (const r of list) tx.objectStore(RECORDS).put(r);
  await new Promise<void>((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
  notify();
}
export async function deleteRecord(id: string): Promise<void> {
  const s = await store(RECORDS, "readwrite");
  await wrap(s.delete(id));
  notify();
}
export async function clearAll(): Promise<void> {
  const db = await openDB();
  const tx = db.transaction([RECORDS, MEDIA], "readwrite");
  tx.objectStore(RECORDS).clear();
  tx.objectStore(MEDIA).clear();
  await new Promise<void>((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
  notify();
}

export async function putMedia(item: MediaItem): Promise<void> {
  const s = await store(MEDIA, "readwrite");
  await wrap(s.put(item));
  notify();
}
export async function getMedia(key: string): Promise<MediaItem | undefined> {
  const s = await store(MEDIA, "readonly");
  return wrap<MediaItem | undefined>(s.get(key));
}
export async function getAllMedia(): Promise<MediaItem[]> {
  const s = await store(MEDIA, "readonly");
  return wrap<MediaItem[]>(s.getAll());
}
export async function deleteMedia(key: string): Promise<void> {
  const s = await store(MEDIA, "readwrite");
  await wrap(s.delete(key));
  notify();
}
