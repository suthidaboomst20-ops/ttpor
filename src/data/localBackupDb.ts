/**
 * Browser IndexedDB mirror storage for OR TPP HUB 4.0
 * Acts as a resilient secondary local store alongside localStorage so typed records
 * can be recovered automatically if localStorage is cleared or quota-limited.
 */

const DB_NAME = 'tpp_or_hub_backup_db';
const DB_VERSION = 1;
const STORE_NAME = 'snapshots';
const SNAPSHOT_KEY = 'latest_state_2570';

export interface LocalBackupSnapshot {
  updatedAt: string;
  cases: any[];
  categories?: any[];
  specialtiesList?: string[];
  incidents?: any[];
  customOperationItems?: any[];
  operationManualAdjustments?: Record<string, Record<string, number[]>>;
  directOperationEntries?: any[];
  draftCase?: any | null;
}

const openBackupDb = (): Promise<IDBDatabase | null> => {
  return new Promise(resolve => {
    try {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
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
};

export const saveSnapshotToIndexedDB = async (snapshot: LocalBackupSnapshot): Promise<void> => {
  const db = await openBackupDb();
  if (!db) return;
  try {
    await new Promise<void>(resolve => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(snapshot, SNAPSHOT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Ignore storage errors silently
  } finally {
    db.close();
  }
};

export const loadSnapshotFromIndexedDB = async (): Promise<LocalBackupSnapshot | null> => {
  const db = await openBackupDb();
  if (!db) return null;
  try {
    return await new Promise<LocalBackupSnapshot | null>(resolve => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(SNAPSHOT_KEY);
      req.onsuccess = () => resolve((req.result as LocalBackupSnapshot) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
};
