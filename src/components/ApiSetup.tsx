import { useState } from 'react'
import { Shield, Key, ExternalLink, FlaskConical } from 'lucide-react'
import { saveSettings } from '../store/settings'

interface Props {
  onComplete: () => void
}

export function ApiSetup({ onComplete }: Props) {
  const [apiKey, setApiKey] = useState('')
  const [mode, setMode] = useState<'demo' | 'api'>('demo')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (mode === 'api' && !apiKey.trim()) {
      setError('API key is required')
      return
    }
    saveSettings({
      apiKey: apiKey.trim(),
      demoMode: mode === 'demo',
      // Auto-select first host/site in demo mode so data loads immediately
      selectedHostId: mode === 'demo' ? 'host-udm-pro-1' : null,
      selectedSiteId: mode === 'demo' ? 'site-default' : null,
    })
    onComplete()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-accent)] flex items-center justify-center">
            <Shield size={28} className="text-white" />
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-2">UniFi Firewall Mapper</h1>
          <p className="text-[var(--color-text-muted)] text-sm">
            Visualize your UniFi firewall rules and zone topology
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 space-y-5">
          {/* Mode toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('demo')}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors cursor-pointer border ${
                mode === 'demo'
                  ? 'bg-[var(--color-accent-bg)] border-[var(--color-accent-border)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]'
              }`}
            >
              <FlaskConical size={16} />
              Demo Mode
            </button>
            <button
              type="button"
              onClick={() => setMode('api')}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors cursor-pointer border ${
                mode === 'api'
                  ? 'bg-[var(--color-accent-bg)] border-[var(--color-accent-border)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]'
              }`}
            >
              <Key size={16} />
              Live API
            </button>
          </div>

          {mode === 'demo' ? (
            <div className="rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border-subtle)] p-4">
              <p className="text-sm text-[var(--color-text-muted)]">
                Explore with realistic mock data — 6 zones, 17 firewall rules, full zone topology visualization.
              </p>
              <p className="text-xs text-[var(--color-text-dim)] mt-2">
                No UniFi device or API key required.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">
                  UniFi API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => { setApiKey(e.target.value); setError('') }}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  autoComplete="off"
                  className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2.5 text-sm font-mono text-[var(--color-text)] placeholder:text-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-accent)]"
                />
                {error && <p className="text-xs text-[var(--color-drop)] mt-1">{error}</p>}
              </div>
              <a
                href="https://developer.ui.com/site-manager/v1.0.0/gettingstarted"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-[var(--color-accent)] hover:underline"
              >
                <ExternalLink size={12} />
                How to get your API key
              </a>
              <div className="rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border-subtle)] p-3">
                <p className="text-xs text-[var(--color-text-dim)]">
                  The API key is stored in your browser's localStorage and is only used to call the UniFi API.
                  In development, requests proxy through Vite to avoid CORS issues.
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[var(--color-accent)] hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition-colors cursor-pointer text-sm"
          >
            {mode === 'demo' ? 'Explore Demo' : 'Connect'}
          </button>
        </form>
      </div>
    </div>
  )
}
