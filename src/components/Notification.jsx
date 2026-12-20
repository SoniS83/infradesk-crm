import { useNotify } from '../contexts/NotificationContext'
import { COLORS } from '../utils/constants'

const typeStyles = {
  success: { bg: COLORS.greenBg, border: COLORS.green, color: COLORS.green },
  error: { bg: COLORS.redBg, border: COLORS.red, color: COLORS.red },
  info: { bg: COLORS.blueBg, border: COLORS.blue, color: COLORS.blue },
}

export default function Notification() {
  const { items, dismiss } = useNotify()
  if (!items.length) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: 20,
        right: 20,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxWidth: 360,
      }}
    >
      {items.map((n) => {
        const s = typeStyles[n.type] || typeStyles.info
        return (
          <div
            key={n.id}
            onClick={() => dismiss(n.id)}
            style={{
              background: s.bg,
              border: `1px solid ${s.border}`,
              color: s.color,
              padding: '12px 16px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 500,
              boxShadow: '0 8px 24px rgba(10,22,40,0.12)',
              cursor: 'pointer',
            }}
          >
            {n.message}
          </div>
        )
      })}
    </div>
  )
}
