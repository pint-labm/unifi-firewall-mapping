import { useState } from 'react'
import { Save, Trash2, Key, Globe, FlaskConical, CheckCircle } from 'lucide-react'
import { saveSettings, clearSettings } from '../store/settings'
import type { AppSettings } from '../types/unifi'

interface Props {
  settings: AppSettings
  onSettingsChange: (s: AppSettings) => void
}

export function SettingsPage({ settings, onSettingsChange }: Props) {
  const [form, setForm] = useState({ ...settings })
  const [saved, setSaved] = useState(false)

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const next = saveSettings(form)
    onSettingsChange(next)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleReset() {
    if (!confirm('Reset all settings and return to setup?')) return
    clearSettings()
    window.location.reload()
  }

  return (
    <div className="p-6 max-w-xl flex flex-col gap-6">
      <div>
        <h2 className="text-base font-semibold text-[var(--color-text)]">Settings</h2>
        <p className="text-xs text-[var(--color-text-dim)] mt-0.5">
          Configure your UniFi API connection
        </p>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-5">
        {/* Mode */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center gap-2">
            <FlaskConical size={14} className="text-[var(--color-text-muted)]" />
            <span className="text-sm font-medium text-[var(--color-text)]">Mode</span>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, demoMode: true }))}
                className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer border ${
                  form.demoMode
                    ? 'bg-[var(--color-accent-bg)] border-[var(--color-accent-border)] text-[var(--color-accent)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]'
                }`}
              >
                Demo Mode
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, demoMode: false }))}
                className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer border ${
                  !form.demoMode
                    ? 'bg-[var(--color-accent-bg)] border-[var(--color-accent-border)] text-[var(--color-accent)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]'
                }`}
              >
                Live API
              </button>
            </div>
          </div>
        </div>

        {/* API Key */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center gap-2">
            <Key size={14} className="text-[var(--color-text-muted)]" />
            <span className="text-sm font-medium text-[var(--color-text)]">API Key</span>
          </div>
          <div className="p-4 space-y-3">
            <input
              type="password"
              value={form.apiKey}
              onChange={(e) => setForm((f) => ({ ...f, apiKey: e.target.value }))}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              autoComplete="off"
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2.5 text-sm font-mono text-[var(--color-text)] placeholder:text-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-accent)]"
            />
            <p className="text-xs text-[var(--color-text-dim)]">
              Stored in localStorage. Only used for UniFi API requests.
            </p>
          </div>
        </div>

        {/* Base URL */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center gap-2">
            <Globe size={14} className="text-[var(--color-text-muted)]" />
            <span className="text-sm font-medium text-[var(--color-text)]">API Base URL</span>
          </div>
          <div className="p-4 space-y-3">
            <input
              type="text"
              value={form.baseUrl}
              onChange={(e) => setForm((f) => ({ ...f, baseUrl: e.target.value }))}
              placeholder="/api/unifi"
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2.5 text-sm font-mono text-[var(--color-text)] placeholder:text-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-accent)]"
            />
            <div className="space-y-1 text-xs text-[var(--color-text-dim)]">
              <p><code className="font-mono bg-[var(--color-surface-2)] px-1 rounded">/api/unifi</code> — uses Vite proxy → api.ui.com (development)</p>
              <p><code className="font-mono bg-[var(--color-surface-2)] px-1 rounded">https://192.168.1.1</code> — direct device URL</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="flex-1 flex items-center justify-center gap-2 bg-[var(--color-accent)] hover:bg-blue-600 text-white font-semibold py-2.5 rounded-xl transition-colors cursor-pointer text-sm"
          >
            {saved ? <CheckCircle size={15} /> : <Save size={15} />}
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl border border-[var(--color-drop-border)] text-[var(--color-drop)] hover:bg-[var(--color-drop-bg)] transition-colors cursor-pointer text-sm flex items-center gap-2"
          >
            <Trash2 size={15} />
            Reset
          </button>
        </div>
      </form>
    </div>
  )
}
