import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { COLORS, FONT_BRAND, btnGold, inputStyle } from '../utils/constants'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('admin@propdesk.in')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="login-page"
      style={{
        background: `linear-gradient(155deg, ${COLORS.navy} 0%, ${COLORS.navyLight} 48%, #061018 100%)`,
      }}
    >
      <form
        onSubmit={submit}
        className="login-form"
        style={{
          background: 'rgba(10,22,40,0.72)',
          border: `1px solid rgba(201,168,76,0.35)`,
          borderRadius: 16,
          boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            className="login-brand"
            style={{
              fontFamily: FONT_BRAND,
              fontWeight: 600,
              letterSpacing: '0.14em',
              color: COLORS.gold,
              lineHeight: 1,
              textTransform: 'uppercase',
            }}
          >
            INFRADESK
          </div>
          <p
            style={{
              margin: '10px 0 0',
              fontSize: 10,
              letterSpacing: '0.28em',
              color: 'rgba(255,255,255,0.55)',
              textTransform: 'uppercase',
            }}
          >
            Real Estate CRM
          </p>
        </div>

        <label style={label}>Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ ...inputStyle, background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.15)', color: COLORS.white }}
        />
        <label style={{ ...label, marginTop: 14 }}>Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ ...inputStyle, background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.15)', color: COLORS.white }}
        />

        {error ? (
          <div style={{ marginTop: 14, padding: '10px 12px', background: COLORS.redLight, color: COLORS.red, borderRadius: 8, fontSize: 13 }}>
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          style={{
            ...btnGold,
            width: '100%',
            marginTop: 22,
            padding: '12px 16px',
            fontSize: 14,
            cursor: busy ? 'wait' : 'pointer',
          }}
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

const label = { display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }
