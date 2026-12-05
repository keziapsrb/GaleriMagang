import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Tentang from './pages/Tentang'
import Lowongan from './pages/Lowongan'
import Galeri from './pages/Galeri'
import Faq from './pages/Faq'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Daftar from './pages/Daftar'
import AdminPendaftaran from './pages/admin/AdminPendaftaran'

export default function App() {
  return (
    <Routes>
      {/* Halaman publik berbagi navbar, navigasi bawah HP, dan footer */}
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/tentang" element={<Tentang />} />
        <Route path="/lowongan" element={<Lowongan />} />
        <Route path="/galeri" element={<Galeri />} />
        <Route path="/faq" element={<Faq />} />
      </Route>

      {/* Auth, pendaftar, dan admin: belum dirapikan (menyusul) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/daftar" element={<ProtectedRoute><Daftar /></ProtectedRoute>} />
      <Route path="/admin/pendaftaran"
             element={<ProtectedRoute adminOnly><AdminPendaftaran /></ProtectedRoute>} />
    </Routes>
  )
}
