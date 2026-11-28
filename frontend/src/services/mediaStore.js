/**
 * mediaStore.js
 * ─────────────
 * Guarda fotos e vídeos enviados pelo trabalhador no IndexedDB do navegador
 * (o localStorage só aguenta ~5 MB, o que não cabe nem um vídeo curto).
 *
 * Uma mídia salva é referenciada como "idb:<chave>". URLs normais (http/https
 * ou caminhos /shorts/x.mp4) passam direto, sem passar pelo IndexedDB.
 */

const DB_NAME = 'movipay_media';
const STORE = 'files';
const urlCache = new Map();

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB indisponível'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(mode, fn) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const result = fn(t.objectStore(STORE));
        t.oncomplete = () => resolve(result?.result ?? result);
        t.onerror = () => reject(t.error);
      })
  );
}

export const mediaStore = {
  isLocalRef: (src) => typeof src === 'string' && src.startsWith('idb:'),

  /** Salva um File/Blob e devolve a referência "idb:<chave>". */
  async save(file) {
    const key = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    await tx('readwrite', (s) => s.put(file, key));
    return `idb:${key}`;
  },

  /** Converte uma referência em URL utilizável em <img>/<video>. */
  async resolve(src) {
    if (!this.isLocalRef(src)) return src;
    if (urlCache.has(src)) return urlCache.get(src);
    const key = src.slice(4);
    const blob = await tx('readonly', (s) => s.get(key));
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    urlCache.set(src, url);
    return url;
  },

  async remove(src) {
    if (!this.isLocalRef(src)) return;
    const url = urlCache.get(src);
    if (url) {
      URL.revokeObjectURL(url);
      urlCache.delete(src);
    }
    try {
      await tx('readwrite', (s) => s.delete(src.slice(4)));
    } catch {
      /* já não existia */
    }
  },
};

export default mediaStore;
