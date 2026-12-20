import { useCRM } from '../contexts/CRMContext'
import { COLORS } from '../utils/constants'

export default function ServerStatus() {
  const { serverOk } = useCRM()
  if (serverOk) return null
  return (
    <div
      style={{
        background: COLORS.red,
        color: COLORS.white,
        textAlign: 'center',
        padding: '8px 16px',
        fontSize: 13,
        fontWeight: 500,
      }}
    >
      Cannot reach API on port 3012. Run <code style={{ opacity: 0.9 }}>npm run server</code> or{' '}
      <code style={{ opacity: 0.9 }}>npm start</code>.
    </div>
  )
}
