import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Shield, Settings, Wifi, WifiOff, Route } from 'lucide-react'
import { clsx } from 'clsx'
import type { Host, Site } from '../types/unifi'

interface Props {
  host: Host | null
  site: Site | null
}

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/rules', label: 'Firewall Rules', icon: Shield },
  { to: '/trace', label: 'Traffic Tracer', icon: Route },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ host, site }: Props) {
  return (
    <aside className="w-56 shrink-0 flex flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] min-h-screen">
      {/* Brand */}
      <div className="px-5 py-4 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[var(--color-accent)] flex items-center justify-center shrink-0">
            <Shield size={14} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-[var(--color-text)]">UniFi Mapper</span>
        </div>
      </div>

      {/* Host/Site indicator */}
      {host && (
        <div className="px-4 py-3 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-1.5 mb-0.5">
            {host.isOnline
              ? <Wifi size={11} className="text-[var(--color-accept)] shrink-0" />
              : <WifiOff size={11} className="text-[var(--color-drop)] shrink-0" />
            }
            <span className="text-xs font-medium text-[var(--color-text)] truncate">{host.name}</span>
          </div>
          {site && (
            <div className="text-[11px] text-[var(--color-text-dim)] pl-[18px]">
              {site.name}
            </div>
          )}
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-3">
        <ul className="space-y-0.5">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer',
                    isActive
                      ? 'bg-[var(--color-accent-bg)] text-[var(--color-accent)] font-medium'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)]',
                  )
                }
              >
                <Icon size={15} />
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
          className="text-[11px] text-[var(--color-text-dim)] hover:text-[var(--color-text-muted)] transition-colors"
        >
          UniFi API docs →
        </a>
      </div>
    </aside>
  )
}
