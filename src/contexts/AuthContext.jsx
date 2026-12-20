import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api, { SESSION_KEY, TOKEN_KEY } from '../services/api'
import { can, isSuperAdmin } from '../data/roleConfig'
import { displayName } from '../utils/helpers'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      if (!localStorage.getItem(TOKEN_KEY)) return null
      const raw = localStorage.getItem(SESSION_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function refresh() {
      if (!user?.id) {
        setLoading(false)
        return
      }
      try {
        const fresh = await api.me()
        if (!cancelled && fresh) {
          setUser(fresh)
          localStorage.setItem(SESSION_KEY, JSON.stringify(fresh))
        }
      } catch {
        /* keep cached session */
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    refresh()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const login = useCallback(async (email, password) => {
    const { token, user: signedIn } = await api.login(email, password)
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(SESSION_KEY, JSON.stringify(signedIn))
    setUser(signedIn)
    return signedIn
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(TOKEN_KEY)
  }, [])

  const updateSessionUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...partial }
      localStorage.setItem(SESSION_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      updateSessionUser,
      isAuthenticated: !!user,
      isAdmin: isSuperAdmin(user?.role),
      can: (module, action) => can(user?.role, module, action),
      displayName: displayName(user),
    }),
    [user, loading, login, logout, updateSessionUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
