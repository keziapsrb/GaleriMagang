import { createContext, useContext, useEffect, useState } from 'react'
import api, { getToken, setToken } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Saat halaman dibuka, cek token yang tersimpan
  useEffect(() => {
    if (!getToken()) { setLoading(false); return }
    api.get('/me').then(setUser).catch(() => setToken(null)).finally(() => setLoading(false))
  }, [])

  async function masuk(path, body) {
    const r = await api.post(path, body)
    setToken(r.token)
    setUser(r.user)
    return r.user
  }

  const value = {
    user,
    profile: user, // nama lama, dipertahankan agar halaman lain tidak berubah
    session: user,
    isAdmin: user?.role === 'admin',
    loading,
    login: (email, password) => masuk('/login', { email, password }),
    register: (email, password, nama_lengkap) =>
      masuk('/register', { email, password, nama_lengkap }),
    logout: async () => {
      try { await api.post('/logout') } catch { /* token sudah tidak berlaku */ }
      setToken(null); setUser(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
