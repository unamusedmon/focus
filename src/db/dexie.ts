import Dexie, { type Table } from 'dexie';

export interface Task {
  id: string;
  text: string;
  createdAt: string;
  completedAt: string | null;
  dismissedAt: string | null;
  priority: 'high' | 'medium' | 'low';
  interest: number; // 1-5, how interesting does this feel
  brokenDown: boolean; // was split into micro-steps
  microSteps: string[];
  lastModified: string;
}

export interface Worry {
  id: string;
  text: string;
  createdAt: string;
  dismissedAt: string | null;
  lastModified: string;
}

export interface EnergyEntry {
  id: string;
  value: number; // 1-5
  timestamp: string;
  note: string;
}

export interface BrainDump {
  id: string;
  text: string;
  createdAt: string;
  imported: boolean; // has been pulled into tasks
  lastModified: string;
}

export interface SyncState {
  id: string;
  serverETag: string | null;
  lastSyncAt: string | null;
  lastLocalChange: string | null;
}

class AppDB extends Dexie {
  tasks!: Table<Task>;
  worries!: Table<Worry>;
  energyLog!: Table<EnergyEntry>;
  brainDumps!: Table<BrainDump>;
  syncState!: Table<SyncState>;

  constructor() {
    super('adhd-app-db');
    this.version(1).stores({
      tasks: 'id, createdAt, completedAt, dismissedAt, priority, lastModified',
      worries: 'id, createdAt, dismissedAt, lastModified',
      energyLog: 'id, timestamp',
      brainDumps: 'id, createdAt, imported, lastModified',
      syncState: 'id',
    });
  }
}

export const db = new AppDB();

// Initialize sync state if not exists
export async function getSyncState(): Promise<SyncState> {
  const existing = await db.syncState.get('main');
  if (existing) return existing;
  const init: SyncState = {
    id: 'main',
    serverETag: null,
    lastSyncAt: null,
    lastLocalChange: null,
  };
  await db.syncState.put(init);
  return init;
}

export async function updateSyncState(updates: Partial<SyncState>) {
  const current = await getSyncState();
  await db.syncState.put({ ...current, ...updates });
}
