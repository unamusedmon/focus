import { createClient } from 'webdav';
import { db, type Task, type Worry, type EnergyEntry, type BrainDump } from '../db/dexie';
import { getSyncState, updateSyncState } from '../db/dexie';
import { useSettingsStore } from '../store/useSettingsStore';

const REMOTE_FILE = '/adhd-tasks.json';

interface SyncData {
  version: number;
  lastModified: string;
  tasks: Task[];
  worries: Worry[];
  energyLog: EnergyEntry[];
  brainDumps: BrainDump[];
}

let syncTimeout: ReturnType<typeof setTimeout> | null = null;
let isSyncing = false;

/**
 * Debounced sync trigger — waits 2s after last change, then syncs.
 * Multiple rapid calls collapse into one sync.
 */
export function triggerSync() {
  const { webdav } = useSettingsStore.getState().settings;
  if (!webdav.enabled || !webdav.url) return;

  if (syncTimeout) clearTimeout(syncTimeout);
  syncTimeout = setTimeout(() => {
    performSync();
  }, 2000);
}

/**
 * Full sync: push local → server, then pull server → local merge
 */
async function performSync() {
  if (isSyncing) return;
  isSyncing = true;

  try {
    const { webdav } = useSettingsStore.getState().settings;
    if (!webdav.enabled || !webdav.url) {
      isSyncing = false;
      return;
    }

    const client = createClient(webdav.url, {
      username: webdav.username,
      password: webdav.password,
    });

    const syncState = await getSyncState();

    // Step 1: Collect all local data
    const localData = await collectLocalData();

    // Step 2: Check if server has data
    const serverExists = await client.exists(REMOTE_FILE);

    if (serverExists) {
      // Pull server data
      const serverRaw = await client.getFileContents(REMOTE_FILE, { format: 'text' });
      const serverData: SyncData = JSON.parse(serverRaw as string);

      // Check server metadata for change detection
      const serverStat = await client.stat(REMOTE_FILE);
      const serverETag = (serverStat as any)?.etag ?? null;

      // Check if server changed since last sync
      if (syncState.serverETag !== serverETag && serverData.lastModified > (syncState.lastSyncAt ?? '')) {
        // Server has newer data — merge
        await mergeServerData(serverData);
      }

      // Push local data
      await client.putFileContents(REMOTE_FILE, JSON.stringify(localData, null, 2), {
        overwrite: true,
      });
    } else {
      // First sync — just push
      await client.putFileContents(REMOTE_FILE, JSON.stringify(localData, null, 2), {
        overwrite: true,
      });
    }

    // Update sync state
    const statAfter = await client.stat(REMOTE_FILE);
    const newETag = (statAfter as any)?.etag ?? null;
    await updateSyncState({
      serverETag: newETag,
      lastSyncAt: new Date().toISOString(),
      lastLocalChange: localData.lastModified,
    });
  } catch (e) {
    console.error('WebDAV sync failed:', e);
    // Don't crash — sync failures are silent in ADHD app (no guilt)
  } finally {
    isSyncing = false;
  }
}

/**
 * Collect all non-dismissed data from local DB
 */
async function collectLocalData(): Promise<SyncData> {
  const tasks = await db.tasks.toArray();
  const worries = await db.worries.toArray();
  const energyLog = await db.energyLog.toArray();
  const brainDumps = await db.brainDumps.toArray();

  const allModified = [
    ...tasks.map(t => t.lastModified),
    ...worries.map(w => w.lastModified),
    ...energyLog.map(e => e.timestamp),
    ...brainDumps.map(b => b.lastModified),
  ].filter(Boolean).sort().reverse();

  return {
    version: 1,
    lastModified: allModified[0] ?? new Date().toISOString(),
    tasks,
    worries,
    energyLog,
    brainDumps,
  };
}

/**
 * Merge server data into local DB. Last-write-wins per entity.
 */
async function mergeServerData(serverData: SyncData) {
  // Merge tasks
  const localTasks = await db.tasks.toArray();
  const taskMap = new Map<string, Task>();
  localTasks.forEach(t => taskMap.set(t.id, t));
  serverData.tasks.forEach(st => {
    const local = taskMap.get(st.id);
    if (!local) {
      // New from server — add it
      db.tasks.add(st);
    } else if (st.lastModified > local.lastModified) {
      // Server is newer — update local
      db.tasks.put(st);
    }
    // Otherwise local wins, do nothing
  });

  // Merge worries
  const localWorries = await db.worries.toArray();
  const worryMap = new Map<string, Worry>();
  localWorries.forEach(w => worryMap.set(w.id, w));
  serverData.worries.forEach(sw => {
    const local = worryMap.get(sw.id);
    if (!local) {
      db.worries.add(sw);
    } else if (sw.lastModified > local.lastModified) {
      db.worries.put(sw);
    }
  });

  // Merge energy log (by timestamp, no conflicts really)
  const localEnergy = await db.energyLog.toArray();
  const energyTimestamps = new Set(localEnergy.map(e => e.timestamp));
  serverData.energyLog.forEach(se => {
    if (!energyTimestamps.has(se.timestamp)) {
      db.energyLog.add(se);
    }
  });

  // Merge brain dumps
  const localDumps = await db.brainDumps.toArray();
  const dumpMap = new Map<string, BrainDump>();
  localDumps.forEach(d => dumpMap.set(d.id, d));
  serverData.brainDumps.forEach(sd => {
    const local = dumpMap.get(sd.id);
    if (!local) {
      db.brainDumps.add(sd);
    } else if (sd.lastModified > local.lastModified) {
      db.brainDumps.put(sd);
    }
  });
}

/**
 * Manual sync — call from settings page
 */
export async function manualSync() {
  await performSync();
}
