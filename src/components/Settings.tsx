import { useState } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { manualSync } from '../sync/webdav';

export default function Settings() {
  const settings = useSettingsStore((s) => s.settings);
  const updateWebDAV = useSettingsStore((s) => s.updateWebDAV);
  const updateTimerDefaults = useSettingsStore((s) => s.updateTimerDefaults);
  const testWebDAVConnection = useSettingsStore((s) => s.testWebDAVConnection);

  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'done'>('idle');

  const handleTestConnection = async () => {
    setTestStatus('testing');
    setTestMessage('');
    const result = await testWebDAVConnection();
    setTestStatus(result.success ? 'success' : 'error');
    setTestMessage(result.message);
  };

  const handleManualSync = async () => {
    setSyncStatus('syncing');
    await manualSync();
    setSyncStatus('done');
    setTimeout(() => setSyncStatus('idle'), 2000);
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">settings</h2>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          make it yours. or don't. defaults are fine.
        </p>
      </div>

      {/* WebDAV Sync */}
      <section>
        <h3 className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">webdav sync</h3>
        <div className="space-y-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)] p-4">
          <div>
            <label className="text-xs text-[var(--color-text-muted)] mb-1 block">server url</label>
            <input
              type="text"
              value={settings.webdav.url}
              onChange={(e) => updateWebDAV({ url: e.target.value })}
              placeholder="https://nextcloud.example.com/remote.php/dav/files/..."
              className="w-full px-3 py-2.5 bg-[var(--color-bg)] rounded-[var(--radius-sm)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--color-text-muted)] mb-1 block">username</label>
              <input
                type="text"
                value={settings.webdav.username}
                onChange={(e) => updateWebDAV({ username: e.target.value })}
                className="w-full px-3 py-2.5 bg-[var(--color-bg)] rounded-[var(--radius-sm)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--color-text-muted)] mb-1 block">password</label>
              <input
                type="password"
                value={settings.webdav.password}
                onChange={(e) => updateWebDAV({ password: e.target.value })}
                className="w-full px-3 py-2.5 bg-[var(--color-bg)] rounded-[var(--radius-sm)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={() => updateWebDAV({ enabled: !settings.webdav.enabled })}
              className={`relative w-10 h-6 rounded-full transition-colors ${
                settings.webdav.enabled ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border)]'
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.webdav.enabled ? 'translate-x-4' : ''
                }`}
              />
            </button>
            <span className="text-xs text-[var(--color-text-secondary)]">
              {settings.webdav.enabled ? 'sync enabled' : 'sync disabled'}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleTestConnection}
              disabled={testStatus === 'testing' || !settings.webdav.url}
              className="px-4 py-2 bg-[var(--color-bg)] text-[var(--color-text-secondary)] text-xs rounded-[var(--radius-sm)] border border-[var(--color-border)] disabled:opacity-30 hover:border-[var(--color-border-focus)] transition-colors"
            >
              {testStatus === 'testing' ? 'testing...' : 'test connection'}
            </button>
            <button
              onClick={handleManualSync}
              disabled={syncStatus === 'syncing' || !settings.webdav.enabled}
              className="px-4 py-2 bg-[var(--color-accent)] text-[var(--color-bg)] text-xs rounded-[var(--radius-sm)] disabled:opacity-30 hover:bg-[var(--color-accent-hover)] transition-colors"
            >
              {syncStatus === 'syncing' ? 'syncing...' : syncStatus === 'done' ? 'done' : 'sync now'}
            </button>
          </div>

          {testMessage && (
            <p
              className={`text-xs ${
                testStatus === 'success' ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
              }`}
            >
              {testMessage}
            </p>
          )}
        </div>
      </section>

      {/* Timer defaults */}
      <section>
        <h3 className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">timer defaults</h3>
        <div className="space-y-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)] p-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--color-text-muted)] mb-1 block">focus (min)</label>
              <input
                type="number"
                min={1}
                max={120}
                value={settings.timerDefaults.focusMinutes}
                onChange={(e) => updateTimerDefaults({ focusMinutes: parseInt(e.target.value) || 25 })}
                className="w-full px-3 py-2.5 bg-[var(--color-bg)] rounded-[var(--radius-sm)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--color-text-muted)] mb-1 block">break (min)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={settings.timerDefaults.breakMinutes}
                onChange={(e) => updateTimerDefaults({ breakMinutes: parseInt(e.target.value) || 5 })}
                className="w-full px-3 py-2.5 bg-[var(--color-bg)] rounded-[var(--radius-sm)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Emergency mode */}
      <section>
        <h3 className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">emergency mode</h3>
        <div className="space-y-3 bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)] p-4">
          <div>
            <label className="text-xs text-[var(--color-text-muted)] mb-1 block">
              max micro-steps when auto-breaking down
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={settings.emergencyMode.maxMicroSteps}
              onChange={(e) =>
                useSettingsStore.setState((state) => ({
                  settings: {
                    ...state.settings,
                    emergencyMode: {
                      ...state.settings.emergencyMode,
                      maxMicroSteps: parseInt(e.target.value) || 3,
                    },
                  },
                }))
              }
              className="w-full px-3 py-2.5 bg-[var(--color-bg)] rounded-[var(--radius-sm)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            />
          </div>
        </div>
      </section>

      {/* About */}
      <section className="pt-4 border-t border-[var(--color-border)]">
        <p className="text-[var(--color-text-muted)] text-xs text-center">
          built for ADHD brains. no guilt, no streaks, no red badges.<br />
          your data stays local (and syncs via WebDAV if you want).
        </p>
      </section>
    </div>
  );
}
