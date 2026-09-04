import type { StateStorage } from 'zustand/middleware';

/**
 * Encrypts zustand-persist's serialized state (AES-256-GCM, Web Crypto) before
 * it reaches localStorage, and decrypts it on read.
 *
 * This has to live at the storage-engine layer. Persist's own `partialize` and
 * `merge` hooks run synchronously and `crypto.subtle` is Promise-based, so
 * `StateStorage` is the only seam in the middleware whose getItem/setItem/
 * removeItem are allowed to return promises.
 *
 * It is defense-in-depth only: the key ships in the public bundle (VITE_*), so
 * it raises the bar against passive scraping — an extension grepping
 * localStorage, disk/backup forensics, someone copy-pasting out of devtools —
 * but does not stop active XSS, which can call crypto.subtle.decrypt with the
 * same key the app uses.
 *
 * The cost: an async engine makes persist hydrate in a microtask rather than at
 * store creation, so anything reading persisted state on the first render has
 * to wait on `useAuthHydrated()` first.
 */

let keyPromise: Promise<CryptoKey> | null = null;

const getKey = (): Promise<CryptoKey> => {
  if (!keyPromise) {
    const secret = import.meta.env.VITE_PERSIST_ENCRYPT_KEY;
    const rawKey = Uint8Array.from(atob(secret), (c) => c.charCodeAt(0));

    keyPromise = crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, [
      'encrypt',
      'decrypt',
    ]);
  }

  return keyPromise;
};

const toBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary);
};

// Annotated as Uint8Array<ArrayBuffer> rather than a bare Uint8Array: the bare
// form defaults to ArrayBufferLike, which widens to include SharedArrayBuffer
// and so stops satisfying crypto.subtle's BufferSource parameters.
const fromBase64 = (value: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

const encrypt = async (plaintext: string): Promise<string> => {
  const key = await getKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(plaintext)
  );

  return JSON.stringify({
    iv: toBase64(iv),
    ct: toBase64(new Uint8Array(ciphertext)),
  });
};

const decrypt = async (stored: string): Promise<string> => {
  const { iv, ct } = JSON.parse(stored) as { iv: string; ct: string };
  const key = await getKey();
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(iv) },
    key,
    fromBase64(ct)
  );

  return new TextDecoder().decode(plaintext);
};

const cipherStorage: StateStorage = {
  async getItem(name) {
    const stored = localStorage.getItem(name);
    if (!stored) return stored;

    try {
      return await decrypt(stored);
    } catch {
      return null;
    }
  },
  async setItem(name, value) {
    localStorage.setItem(name, await encrypt(value));
  },
  async removeItem(name) {
    localStorage.removeItem(name);
  },
};

const plainStorage: StateStorage = {
  async getItem(name) {
    return localStorage.getItem(name);
  },
  async setItem(name, value) {
    localStorage.setItem(name, value);
  },
  async removeItem(name) {
    localStorage.removeItem(name);
  },
};

export const encryptedStorage: StateStorage = import.meta.env.PROD
  ? cipherStorage
  : plainStorage;
