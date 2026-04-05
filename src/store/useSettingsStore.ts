import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WebDAVConfig {
  url: string;
  username: string;
  password: string;
  enabled: boolean;
}

export interface ThemeSettings {
  darkMode: boolean;
  noveltyTheme: 'default' | 'ocean' | 'forest' | 'sunset' | 'midnight';
  showAnimations: boolean;
}

export interface AppSettings {
  webdav: WebDAVConfig;
  theme: ThemeSettings;
  timerDefaults: {
    focusMinutes: number;
    breakMinutes: number;
    ambientSound: 'none' | 'brown' | 'pink' | 'rain';
  };
  emergencyMode: {
    autoBreakDown: boolean;
    maxMicroSteps: number;
  };
}

const defaultSettings: AppSettings = {
  webdav: {
    url: '',
    username: '',
    password: '',
    enabled: false,
  },
  theme: {
    darkMode: true,
    noveltyTheme: 'default',
    showAnimations: true,
  },
  timerDefaults: {
    focusMinutes: 25,
    breakMinutes: 5,
    ambientSound: 'none',
  },
  emergencyMode: {
    autoBreakDown: true,
    maxMicroSteps: 3,
  },
};

interface SettingsState {
  settings: AppSettings;
  updateWebDAV: (config: Partial<WebDAVConfig>) => void;
  updateTheme: (theme: Partial<ThemeSettings>) => void;
  updateTimerDefaults: (timer: Partial<typeof defaultSettings.timerDefaults>) => void;
  testWebDAVConnection: () => Promise<{ success: boolean; message: string }>;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,

      updateWebDAV: (config) =>
        set((state) => ({
          settings: {
            ...state.settings,
            webdav: { ...state.settings.webdav, ...config },
          },
        })),

      updateTheme: (theme) =>
        set((state) => ({
          settings: {
            ...state.settings,
            theme: { ...state.settings.theme, ...theme },
          },
        })),

      updateTimerDefaults: (timer) =>
        set((state) => ({
          settings: {
            ...state.settings,
            timerDefaults: { ...state.settings.timerDefaults, ...timer },
          },
        })),

      testWebDAVConnection: async () => {
        const { webdav } = get().settings;
        if (!webdav.url) return { success: false, message: 'No URL configured' };

        try {
          const { createClient } = await import('webdav');
          const client = createClient(webdav.url, {
            username: webdav.username,
            password: webdav.password,
          });
          const exists = await client.exists('/');
          return {
            success: exists,
            message: exists ? 'Connected successfully' : 'Could not reach server',
          };
        } catch (e: any) {
          return { success: false, message: e?.message ?? 'Connection failed' };
        }
      },
    }),
    { name: 'adhd-app-settings' }
  )
);
