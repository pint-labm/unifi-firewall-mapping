import type { AppSettings } from '../types/unifi'

const KEY = 'unifi-mapper-settings'

const defaults: AppSettings = {
  apiKey: '',
  baseUrl: '/api/unifi',
  selectedHostId: null,
  selectedSiteId: null,
  demoMode: true,
}

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...defaults }
    return { ...defaults, ...JSON.parse(raw) }
  } catch {
    return { ...defaults }
  }
}

export function hasExplicitSettings(): boolean {
  return localStorage.getItem(KEY) !== null
}

export function saveSettings(patch: Partial<AppSettings>): AppSettings {
  const next = { ...getSettings(), ...patch }
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}

export function clearSettings(): void {
  localStorage.removeItem(KEY)
}
