/* ============================================================
   src/cache/cache.js
   Simple in-memory TTL cache to prevent redundant API calls.
   Usage:
     cache.get(key)         → data or null
     cache.set(key, data)   → stores with timestamp
     cache.invalidate(key)  → removes exact key
     cache.invalidatePrefix(prefix) → removes all keys starting with prefix
   ============================================================ */

const TTL_MS = 5 * 60 * 1000; // 5 minutes

const store = new Map(); // key → { data, timestamp }

const cache = {
  get(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > TTL_MS) {
      store.delete(key);
      return null;
    }
    return entry.data;
  },

  set(key, data) {
    store.set(key, { data, timestamp: Date.now() });
  },

  has(key) {
    return this.get(key) !== null;
  },

  invalidate(key) {
    store.delete(key);
  },

  /** Remove all cached entries whose key starts with the given prefix */
  invalidatePrefix(prefix) {
    for (const key of store.keys()) {
      if (key.startsWith(prefix)) store.delete(key);
    }
  },

  clear() {
    store.clear();
  },
};

export default cache;
