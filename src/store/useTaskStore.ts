import { create } from 'zustand';
import { liveQuery, type liveQuery as _liveQuery } from 'dexie';
import { db, type Task, type Worry, type EnergyEntry, type BrainDump } from '../db/dexie';
import { generateId } from '../utils/helpers';
import { triggerSync } from '../sync/webdav';

export interface AppState {
  // Tasks
  tasks: Task[];
  visibleTasks: Task[];
  // Worries
  worries: Worry[];
  // Brain dumps
  brainDumps: BrainDump[];
  // Energy
  energyEntries: EnergyEntry[];
  todayEnergy: number | null;
  // Loading
  isLoading: boolean;
  // Actions
  addTask: (text: string, priority?: 'high' | 'medium' | 'low', interest?: number) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  dismissTask: (id: string) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  addWorry: (text: string) => Promise<void>;
  dismissWorry: (id: string) => Promise<void>;
  addBrainDump: (text: string) => Promise<void>;
  importDumpToTask: (dumpId: string) => Promise<void>;
  addEnergy: (value: number, note?: string) => Promise<void>;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const useTaskStore = create<AppState>((_set, _get) => ({
  tasks: [],
  visibleTasks: [],
  worries: [],
  brainDumps: [],
  energyEntries: [],
  todayEnergy: null,
  isLoading: true,

  addTask: async (text, priority = 'medium', interest = 3) => {
    const task: Task = {
      id: generateId(),
      text,
      createdAt: new Date().toISOString(),
      completedAt: null,
      dismissedAt: null,
      priority,
      interest,
      brokenDown: false,
      microSteps: [],
      lastModified: new Date().toISOString(),
    };
    await db.tasks.add(task);
    triggerSync();
  },

  completeTask: async (id) => {
    await db.tasks.update(id, {
      completedAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    });
    triggerSync();
  },

  dismissTask: async (id) => {
    await db.tasks.update(id, {
      dismissedAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    });
    triggerSync();
  },

  updateTask: async (id, updates) => {
    await db.tasks.update(id, {
      ...updates,
      lastModified: new Date().toISOString(),
    });
    triggerSync();
  },

  addWorry: async (text) => {
    const worry: Worry = {
      id: generateId(),
      text,
      createdAt: new Date().toISOString(),
      dismissedAt: null,
      lastModified: new Date().toISOString(),
    };
    await db.worries.add(worry);
    triggerSync();
  },

  dismissWorry: async (id) => {
    await db.worries.update(id, {
      dismissedAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    });
    triggerSync();
  },

  addBrainDump: async (text) => {
    const dump: BrainDump = {
      id: generateId(),
      text,
      createdAt: new Date().toISOString(),
      imported: false,
      lastModified: new Date().toISOString(),
    };
    await db.brainDumps.add(dump);
    triggerSync();
  },

  importDumpToTask: async (dumpId) => {
    const dump = await db.brainDumps.get(dumpId);
    if (!dump) return;
    const task: Task = {
      id: generateId(),
      text: dump.text,
      createdAt: new Date().toISOString(),
      completedAt: null,
      dismissedAt: null,
      priority: 'medium',
      interest: 3,
      brokenDown: false,
      microSteps: [],
      lastModified: new Date().toISOString(),
    };
    await db.tasks.add(task);
    await db.brainDumps.update(dumpId, { imported: true, lastModified: new Date().toISOString() });
    triggerSync();
  },

  addEnergy: async (value, note = '') => {
    const entry: EnergyEntry = {
      id: generateId(),
      value,
      timestamp: new Date().toISOString(),
      note,
    };
    await db.energyLog.add(entry);
    triggerSync();
  },
}));

// Subscribe to Dexie live queries
function startSubscriptions() {
  // Tasks subscription
  liveQuery(() => db.tasks.toArray().then(tasks => tasks.filter(t => t.completedAt === null && t.dismissedAt === null).sort((a, b) => a.createdAt.localeCompare(b.createdAt)))).subscribe(
    (tasks) => useTaskStore.setState({ tasks, visibleTasks: tasks.slice(0, 3), isLoading: false })
  );

  // Worries subscription
  liveQuery(() => db.worries.toArray().then(worries => worries.filter(w => w.dismissedAt === null).sort((a, b) => a.createdAt.localeCompare(b.createdAt)))).subscribe(
    (worries) => useTaskStore.setState({ worries })
  );

  // Brain dumps subscription
  liveQuery(() => db.brainDumps.where('imported').equals(0).sortBy('createdAt')).subscribe(
    (brainDumps) => useTaskStore.setState({ brainDumps })
  );

  // Energy subscription
  liveQuery(() => db.energyLog.orderBy('timestamp').reverse().toArray()).subscribe(
    (entries) => {
      const today = new Date().toDateString();
      const todayEntry = entries.find(e => new Date(e.timestamp).toDateString() === today);
      useTaskStore.setState({ energyEntries: entries, todayEnergy: todayEntry?.value ?? null });
    }
  );
}

startSubscriptions();
