import { useEffect, useState } from 'react'
import { bukaBerkas } from '../../lib/api'
import { getPendaftaranAdmin, ubahStatusPendaftaran } from '../../services/pendaftaran'

const STATUS = ['diajukan', 'diproses', 'diterima', 'ditolak', 'selesai']

export default function AdminPendaftaran() {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')

  const muat = () => getPendaftaranAdmin().then(setRows).catch((e) => setError(e.message))
  useEffect(() => { muat() }, [])

  async function ubah(r, status) {
    try { await ubahStatusPendaftaran(r.id, status, r.catatan_admin); muat() }
    catch (e) { setError(e.message) }
  }

  return (
    <div>
      <h1>Data pendaftaran</h1>
      {error && <p role="alert">{error}</p>}
      {rows.map((r) => (
        <div key={r.id}>
          <strong>{r.user?.nama_lengkap}</strong> - {r.lowongan?.judul} ({r.jenis})
          <select value={r.status} onChange={(e) => ubah(r, e.target.value)}>
            {STATUS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <ul>
            {(r.dokumen ?? []).map((d) => (
              <li key={d.id}>
                <button onClick={() => bukaBerkas(`/dokumen/${d.id}/unduh`).catch((e) => setError(e.message))}>
                  {d.jenis_dokumen?.nama}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
