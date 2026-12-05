import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import useReveal from '../hooks/useReveal'
import useTheme from '../hooks/useTheme'
import Icon from './Icons'
import { NAMA, KONTAK } from '../data/konten'
import '../styles/tokens.css'
import '../styles/landing.css'
import '../styles/layout.css'
import '../styles/pages.css'

// Aturan navigasi:
//  - Menu utama SELALU pindah halaman (route), tidak scroll anchor.
//  - Landing hanya ringkasan; tiap bagian punya tombol "Lihat semua" ke halaman penuhnya.
//  - Filter/tab di dalam halaman memakai query (?tipe=magang) supaya bisa di-share dan dibuka dari link.
const MENU = [
  ['/', 'Beranda', true],
  ['/tentang', 'Tentang'],
  ['/lowongan', 'Lowongan'],
  ['/galeri', 'Galeri'],
  ['/faq', 'FAQ'],
]

export default function Layout() {
  const root = useRef(null)
  const { pathname } = useLocation()
  const { user, isAdmin, logout } = useAuth()
  useReveal(root)
  const { tema, toggle } = useTheme()

  // Pindah halaman selalu mulai dari atas
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  const akunTo = user ? '/dashboard' : '/login'

  return (
    <div className="gm js" ref={root}>
      <header className="nav">
        <div className="nav-in">
          <Link className="logo" to="/">{NAMA}</Link>
          <nav className="nav-links" aria-label="Navigasi utama">
            {MENU.map(([to, label, end]) => (
              <NavLink key={to} to={to} end={end}>{label}</NavLink>
            ))}
          </nav>
          <div className="nav-act">
            <button type="button" className="nav-theme" onClick={toggle}
                    aria-label={tema === 'light' ? 'Ganti ke mode gelap' : 'Ganti ke mode terang'}>
              <Icon name={tema === 'light' ? 'bulan' : 'matahari'} size={19} />
            </button>
            {user ? (
              <>
                {isAdmin && <Link className="nav-txt" to="/admin/pendaftaran">Admin</Link>}
                <button className="nav-txt" type="button" onClick={logout}>Keluar</button>
                <Link className="nav-cta" to="/dashboard">Dashboard</Link>
              </>
            ) : (
              <>
                <Link className="nav-txt" to="/login">Masuk</Link>
                <Link className="nav-cta" to="/register">Daftar</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main><Outlet /></main>

      <footer className="foot">
        <div className="wrap foot-grid">
          <div>
            <Link className="logo" to="/">{NAMA}</Link>
            <p className="foot-p">Dokumentasi dan pengalaman magang, plus lowongan magang dan pekerjaan dalam satu tempat.</p>
          </div>
          <div>
            <h4>Jelajahi</h4>
            <Link to="/tentang">Tentang</Link>
            <Link to="/lowongan">Lowongan</Link>
            <Link to="/galeri">Galeri</Link>
            <Link to="/faq">FAQ</Link>
          </div>
          <div>
            <h4>Mulai</h4>
            <Link to={user ? '/daftar' : '/register'}>Daftar Magang</Link>
            <Link to={user ? '/daftar?jenis=pekerjaan' : '/register'}>Lamar Pekerjaan</Link>
            <Link to={akunTo}>{user ? 'Dashboard' : 'Masuk'}</Link>
          </div>
          {(KONTAK.email || KONTAK.telepon || KONTAK.alamat) && (
            <div>
              <h4>Kontak</h4>
              {KONTAK.email && <span>{KONTAK.email}</span>}
              {KONTAK.telepon && <span>{KONTAK.telepon}</span>}
              {KONTAK.alamat && <span>{KONTAK.alamat}</span>}
            </div>
          )}
        </div>
        <div className="wrap foot-end">© {new Date().getFullYear()} {NAMA}. Semua hak dilindungi.</div>
      </footer>

      {/* Navigasi bawah khusus HP */}
      <nav className="bottom" aria-label="Navigasi bawah">
        <NavLink to="/" end><Icon name="home" /><span>Beranda</span></NavLink>
        <NavLink to="/lowongan"><Icon name="kerja" /><span>Lowongan</span></NavLink>
        <NavLink to="/galeri"><Icon name="galeri" /><span>Galeri</span></NavLink>
        <NavLink to="/tentang"><Icon name="info" /><span>Tentang</span></NavLink>
        <NavLink to={akunTo}><Icon name="akun" /><span>{user ? 'Akun' : 'Masuk'}</span></NavLink>
      </nav>
    </div>
  )
}
