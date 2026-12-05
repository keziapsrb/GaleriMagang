import { useState } from 'react'
import { Link } from 'react-router-dom'
import { publicFileUrl } from '../lib/api'

const tgl = (d) => { try { return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) } catch { return d } }

// Kartu lowongan: dipakai di beranda dan halaman /lowongan.
// Tombol Daftar membawa id lowongan ke form (/daftar?lowongan=ID&jenis=TIPE).
export default function LowonganCard({ l, delay = 0 }) {
  const [buka, setBuka] = useState(false)
  const panjang = (l.deskripsi || '').length > 140
  return (
    <article className="card rv" style={{ '--d': `${delay}s` }}>
      {l.path_gambar && <img className="card-img" src={publicFileUrl(l.path_gambar)} alt="" loading="lazy" />}
      <div className="card-tags">
        <span className={`tag ${l.tipe}`}>{l.tipe === 'magang' ? 'Magang' : 'Pekerjaan'}</span>
        {l.kategori && <span className="tag">{l.kategori}</span>}
      </div>
      <h3>{l.judul}</h3>
      <span className="meta">
        {l.lokasi || 'Lokasi menyusul'}{l.deadline ? ` · sampai ${tgl(l.deadline)}` : ''}
      </span>
      {l.deskripsi && <p className={buka ? '' : 'clamp'}>{l.deskripsi}</p>}
      {panjang && (
        <button type="button" className="more" onClick={() => setBuka(!buka)}>
          {buka ? 'Tampilkan lebih sedikit' : 'Selengkapnya'}
        </button>
      )}
      <Link className="go" to={`/daftar?lowongan=${l.id}&jenis=${l.tipe}`}>Daftar lowongan ini →</Link>
    </article>
  )
}
