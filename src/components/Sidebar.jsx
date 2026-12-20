import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { COLORS, SIDEBAR_WIDTH, FONT_BRAND } from '../utils/constants'
import { initials } from '../utils/helpers'
import { ROLE_LABELS } from '../data/roleConfig'
import { Icons } from './Icons'
import { useLayout } from '../contexts/LayoutContext'

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/leads', label: 'Leads', icon: 'leads', module: 'leads' },
  { to: '/pipeline', label: 'Pipeline', icon: 'pipeline', module: 'pipeline' },
  { to: '/properties', label: 'Properties', icon: 'properties', module: 'properties' },
  { to: '/agents', label: 'Agents', icon: 'agents', module: 'agents' },
  { to: '/reports', label: 'Reports', icon: 'reports', module: 'reports' },
  { to: '/ads', label: 'Ads', icon: 'ads', module: 'ads' },
  { to: '/calls', label: 'Call Center', icon: 'calls', module: 'calls' },
  { to: '/support', label: 'Support', icon: 'support', module: 'support' },
  { to: '/users', label: 'Users', icon: 'users', module: 'userManagement' },
  { to: '/company', label: 'Company', icon: 'company', module: 'companySettings' },
  { to: '/settings', label: 'Settings', icon: 'settings', module: 'settings' },
]

export default function Sidebar() {
  const { user, can, logout, displayName } = useAuth()
  const navigate = useNavigate()
  const { mobileNavOpen, closeMobileNav } = useLayout()

  const items = NAV.filter((item) => !item.module || can(item.module, 'view'))
  const roleLabel = (ROLE_LABELS[user?.role] || user?.role || '').toLowerCase()

  return (
    <aside
      className={`app-sidebar${mobileNavOpen ? ' app-sidebar--open' : ''}`}
      style={{
        width: SIDEBAR_WIDTH,
        minWidth: SIDEBAR_WIDTH,
        height: '100vh',
        background: COLORS.navy,
        color: COLORS.white,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ padding: '28px 20px 22px' }}>
        <div
          style={{
            fontFamily: FONT_BRAND,
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: '0.06em',
            color: COLORS.gold,
            lineHeight: 1,
            textTransform: 'uppercase',
          }}
        >
          INFRADESK
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 10,
            letterSpacing: '0.18em',
            color: 'rgba(255,255,255,0.45)',
            textTransform: 'uppercase',
            fontWeight: 500,
          }}
        >
          Real Estate CRM
        </div>
      </div>

      <nav style={{ flex: 1, overflowY: 'auto', padding: '6px 0 12px' }}>
        {items.map((item) => {
          const Icon = Icons[item.icon]
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMobileNav}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 20px',
                margin: '1px 10px',
                borderRadius: 8,
                textDecoration: 'none',
                color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.62)',
                background: isActive ? 'rgba(59, 130, 246, 0.18)' : 'transparent',
                boxShadow: isActive ? 'inset 3px 0 0 #3B82F6' : 'inset 3px 0 0 transparent',
                fontSize: 13.5,
                fontWeight: isActive ? 600 : 450,
                transition: 'background 0.15s, color 0.15s',
              })}
            >
              <span style={{ width: 20, display: 'inline-flex', opacity: 0.92, color: 'inherit' }}>
                {Icon?.(18)}
              </span>
              {item.label}
            </NavLink>
          )
        })}
      </nav>

      <div
        style={{
          padding: '14px 16px 16px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/settings')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('/settings')
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
          }}
        >
          {user?.profileLogo ? (
            <img
              src={user.profileLogo}
              alt=""
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                objectFit: 'cover',
                border: `2px solid ${COLORS.gold}`,
                flexShrink: 0,
              }}
            />
          ) : (
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: COLORS.gold,
                color: COLORS.navy,
                display: 'grid',
                placeItems: 'center',
                fontSize: 12,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {user?.avatar || initials(displayName)}
            </div>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {displayName}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 1 }}>
              {roleLabel}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                logout()
                navigate('/login')
              }}
              style={{
                marginTop: 4,
                padding: 0,
                border: 'none',
                background: 'none',
                color: COLORS.gold,
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
