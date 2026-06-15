import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Shield, Network, Settings, Wifi, WifiOff, Route } from 'lucide-react'
import { clsx } from 'clsx'
import type { Host, Site } from '../types/unifi'

interface Props {
  host: Host | null
  site: Site | null
}

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/rules', label: 'Firewall Rules', icon: Shield },
  { to: '/zones', label: 'Zone Map', icon: Network },
  { to: '/trace', label: 'Traffic Tracer', icon: Route },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ host, site }: Props) {
  return (
    <aside className="w-60 shrink-0 flex flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] min-h-screen">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[var(--color-accent)] flex items-center justify-center shrink-0">
            <Shield size={15} className="text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-[var(--color-text)] leading-tight">UniFi Mapper</div>
            <div className="text-[10px] text-[var(--color-text-dim)] font-mono">firewall visualizer</div>
          </div>
        </div>
      </div>

      {/* Host/Site indicator */}
      {host && (
        <div className="px-4 py-3 border-b border-[var(--color-border-subtle)]">
          <div className="flex items-center gap-2 mb-1">
            {host.isOnline
              ? <Wifi size={12} className="text-[var(--color-accept)]" />
              : <WifiOff size={12} className="text-[var(--color-drop)]" />
            }
            <span className="text-xs font-medium text-[var(--color-text-muted)] truncate">{host.name}</span>
          </div>
          {site && (
            <div className="text-[10px] text-[var(--color-text-dim)] font-mono pl-4">
              Site: {site.name}
            </div>
          )}
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer',
                    isActive
                      ? 'bg-[var(--color-accent-bg)] text-[var(--color-accent)] border border-[var(--color-accent-border)] font-medium'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)]',
                  )
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[var(--color-border)]">
        <a
          href="https://developer.ui.com/site-manager/v1.0.0/gettingstarted"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] text-[var(--color-text-dim)] hover:text-[var(--color-text-muted)] transition-colors"
        >
          UniFi Site Manager API →
        </a>
      </div>
    </aside>
  )
}
