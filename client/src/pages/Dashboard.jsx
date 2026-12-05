import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { bukaBerkas } from '../lib/api'
import { getPendaftaranSaya } from '../services/pendaftaran'

const LABEL = {
  diajukan: 'Diajukan', diproses: 'Sedang diproses', diterima: 'Diterima',
  ditolak: 'Ditolak', selesai: 'Selesai',
}

export default function Dashboard() {
  const { profile, logout } = useAuth()
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  useEffect(() => { getPendaftaranSaya().then(setItems).catch((e) => setError(e.message)) }, [])

  const buka = (path) => bukaBerkas(path).catch((e) => setError(e.message))

  return (
    <div>
      <h1>Halo, {profile?.nama_lengkap}</h1>
      <Link to="/daftar">Buat pendaftaran baru</Link>
      <button onClick={logout}>Keluar</button>
      {error && <p role="alert">{error}</p>}

      <h2>Riwayat pengajuan</h2>
      {items.length === 0 && <p>Belum ada pengajuan.</p>}
      {items.map((p) => (
        <div key={p.id}>
          <strong>{p.lowongan?.judul}</strong> ({p.jenis}) - {LABEL[p.status]}
          {p.catatan_admin && <p>Catatan: {p.catatan_admin}</p>}
          {p.loa && <button onClick={() => buka(`/loa/${p.loa.id}/unduh`)}>Unduh LOA</button>}
          {p.sertifikat && (
            <button onClick={() => buka(`/sertifikat/${p.sertifikat.id}/unduh`)}>Unduh sertifikat</button>
          )}
        </div>
      ))}
    </div>
  )
}
