import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { apiGetMe, apiLogin, apiLogout, apiRegister } from '@/lib/api'

/**
 * AuthContext — exposes the current user, loading state, and auth actions.
 *
 * user     – the authenticated User document from the backend, or null
 * loading  – true while the initial /auth/me check is in flight
 * error    – last auth error message, or null
 * register(fields) – create account + set session cookie
 * login(email, password) – verify credentials + set session cookie
 * logout() – clear session cookie
 */
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)   // true until /me resolves
  const [error,   setError]   = useState(null)

  // On mount, check whether a valid session cookie already exists.
  useEffect(() => {
    apiGetMe()
      .then((u) => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const register = useCallback(async (fields) => {
    setError(null)
    const u = await apiRegister(fields)
    setUser(u)
    return u
  }, [])

  const login = useCallback(async (email, password) => {
    setError(null)
    const u = await apiLogin({ email, password })
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    setError(null)
    await apiLogout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, error, setError, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

/** Hook — throws if used outside AuthProvider */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
