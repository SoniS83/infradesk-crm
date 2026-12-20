import { COLORS } from '../utils/constants'
import { Icons } from './Icons'
import { useLayout } from '../contexts/LayoutContext'

function formatToday() {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function TopBar({ title, subtitle, actions }) {
  const { toggleMobileNav } = useLayout()
  const dateLine = formatToday()
  const sub = subtitle ? `${dateLine} - ${subtitle}` : dateLine

  return (
    <header className="topbar">
      <div className="topbar__primary">
        <button
          type="button"
          className="topbar__menu"
          aria-label="Open menu"
          onClick={toggleMobileNav}
        >
          <span className="topbar__menu-icon" aria-hidden />
        </button>
        <div className="topbar__titles">
          <h1 className="topbar__title">{title}</h1>
          <p className="topbar__subtitle">{sub}</p>
        </div>
      </div>

      <div className="topbar__actions">
        {actions ? <div className="topbar__action-slot">{actions}</div> : null}

        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span className="live-dot" />
          <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.green }}>Live</span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            border: 'none',
            background: COLORS.white,
            color: COLORS.gold,
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 2px 10px rgba(10,22,40,0.08)',
          }}
        >
          {Icons.bell(18)}
        </button>
      </div>
    </header>
  )
}
