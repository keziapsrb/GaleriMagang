import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// <ProtectedRoute>            -> harus login
// <ProtectedRoute adminOnly>  -> harus admin
// Kalau belum login, alamat tujuan (termasuk ?lowongan=ID) dibawa ke /login
// lalu dikembalikan setelah login berhasil.
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p>Memuat...</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />
  return children
}
