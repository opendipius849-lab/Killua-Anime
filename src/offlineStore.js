const DB_NAME = "killua-anime-offline";
const STORE_NAME = "anime";
const DB_VERSION = 1;

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("This browser does not support offline storage."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open device storage."));
    request.onblocked = () => reject(new Error("Offline storage is blocked by another open tab."));
  });
}

async function withStore(mode, callback) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const store = tx.objectStore(STORE_NAME);
    let result;
    try { result = callback(store); }
    catch (error) { db.close(); reject(error); return; }
    tx.oncomplete = () => { db.close(); resolve(result?.result); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error("Device storage request failed.")); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error("Device storage request was cancelled.")); };
  });
}

export async function listOfflineAnime() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error || new Error("Could not read offline titles."));
    tx.oncomplete = () => db.close();
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function saveAnimeOffline(anime) {
  let posterBlob = null;
  if (anime.poster && /^https?:/i.test(anime.poster)) {
    try {
      const response = await fetch(anime.poster, { mode: "cors", credentials: "omit" });
      if (response.ok && response.type !== "opaque") posterBlob = await response.blob();
    } catch { /* Keep the title details even if the image host disallows offline copying. */ }
  }
  const record = { ...anime, posterBlob, cachedAt: Date.now() };
  await withStore("readwrite", store => store.put(record));
  return { posterSaved: Boolean(posterBlob) };
}

export async function removeOfflineAnime(id) {
  await withStore("readwrite", store => store.delete(String(id)));
}

export async function requestPersistentStorage() {
  if (!navigator.storage?.persist) return false;
  try { return await navigator.storage.persist(); } catch { return false; }
}

export async function getOfflineStorageEstimate() {
  try { return await navigator.storage?.estimate?.() || null; } catch { return null; }
}
