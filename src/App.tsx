import { useState, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { ApiSetup } from './components/ApiSetup'
import { useHosts, useSites } from './hooks/useUnifi'
import { getSettings, saveSettings, hasExplicitSettings } from './store/settings'
import type { AppSettings, Host, Site } from './types/unifi'

const Overview = lazy(() => import('./pages/Overview').then((m) => ({ default: m.Overview })))
const FirewallRules = lazy(() => import('./pages/FirewallRules').then((m) => ({ default: m.FirewallRules })))
const ZoneMap = lazy(() => import('./pages/ZoneMap').then((m) => ({ default: m.ZoneMap })))
const SettingsPage = lazy(() => import('./pages/Settings').then((m) => ({ default: m.SettingsPage })))
const TrafficTracer = lazy(() => import('./pages/TrafficTracer').then((m) => ({ default: m.TrafficTracer })))

const PAGE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/rules': 'Firewall Rules',
  '/zones': 'Zone Map',
  '/trace': 'Traffic Tracer',
  '/settings': 'Settings',
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(getSettings)
  const [isSetup, setIsSetup] = useState(hasExplicitSettings)

  function handleSetupComplete() {
    setSettings(getSettings())
    setIsSetup(true)
  }

  if (!isSetup) {
    return <ApiSetup onComplete={handleSetupComplete} />
  }

  return (
    <BrowserRouter>
      <AppShell settings={settings} onSettingsChange={setSettings} />
    </BrowserRouter>
  )
}

function AppShell({
  settings,
  onSettingsChange,
}: {
  settings: AppSettings
  onSettingsChange: (s: AppSettings) => void
}) {
  const location = useLocation()
  const { data: hosts = [] } = useHosts()
  const { data: sites = [] } = useSites(settings.selectedHostId)

  const currentHost: Host | null = hosts.find((h) => h.id === settings.selectedHostId) ?? null
  const currentSite: Site | null = sites.find((s) => s.id === settings.selectedSiteId) ?? null

  const title = PAGE_TITLES[location.pathname] ?? 'UniFi Mapper'

  function handleHostChange(hostId: string) {
    const next = saveSettings({ selectedHostId: hostId, selectedSiteId: null })
    onSettingsChange(next)
  }

  function handleSiteChange(siteId: string) {
    const next = saveSettings({ selectedSiteId: siteId })
    onSettingsChange(next)
  }

  return (
    <div className="flex w-full min-h-screen">
      <Sidebar host={currentHost} site={currentSite} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          hosts={hosts}
          sites={sites}
          selectedHostId={settings.selectedHostId}
          selectedSiteId={settings.selectedSiteId}
          onHostChange={handleHostChange}
          onSiteChange={handleSiteChange}
          demoMode={settings.demoMode}
        />
        <main className="flex-1 overflow-auto">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-64">
                <div className="text-[var(--color-text-dim)] text-sm animate-pulse">Loading…</div>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Overview settings={settings} />} />
              <Route path="/rules" element={<FirewallRules settings={settings} />} />
              <Route path="/zones" element={<ZoneMap settings={settings} />} />
              <Route path="/trace" element={<TrafficTracer settings={settings} />} />
              <Route
                path="/settings"
                element={<SettingsPage settings={settings} onSettingsChange={onSettingsChange} />}
              />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  )
}
