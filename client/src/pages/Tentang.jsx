import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PageHead from '../components/PageHead'
import { VISI, MISI, ALUR } from '../data/konten'

const STATUS = [
  ['Diajukan', 'Berkasmu sudah masuk.'],
  ['Sedang diproses', 'Admin memeriksa data dan dokumen.'],
  ['Diterima / Ditolak', 'Hasil seleksi. Magang yang diterima mendapat LOA.'],
  ['Selesai', 'Khusus magang. Sertifikat tersedia.'],
]

export default function Tentang() {
  const { user } = useAuth()
  return (
    <>
      <PageHead kick="Tentang Kami" title="Visi, Misi, dan Cara Kerja" sub="Platform dokumentasi pengalaman magang sekaligus tempat mendaftar magang dan pekerjaan." />

      <section className="sec bg2 tight">
        <div className="wrap two">
          <div className="box rv"><h3>Visi</h3><p>{VISI}</p></div>
          <div className="box rv" style={{ '--d': '.1s' }}><h3>Misi</h3><ul>{MISI.map((m) => <li key={m}>{m}</li>)}</ul></div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className="head rv"><span className="kick">Cara Daftar</span><h2 className="h2">Empat Langkah, Semua Online</h2></div>
          <div className="steps">
            {ALUR.map(([t, d], i) => (
              <div className="step rv" style={{ '--d': `${i * 0.08}s` }} key={t}>
                <b>{i + 1}</b><h3>{t}</h3><p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec bg2 tight">
        <div className="wrap">
          <div className="head rv"><span className="kick">Status</span><h2 className="h2">Pantau Prosesnya</h2></div>
          <ol className="timeline">
            {STATUS.map(([t, d], i) => (
              <li className="rv" style={{ '--d': `${i * 0.08}s` }} key={t}><b>{t}</b><span>{d}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap rv">
          <h2 className="h2">Ada pertanyaan?</h2>
          <div className="hero-cta">
            <Link className="btn" to={user ? '/daftar' : '/register'}>Daftar Sekarang</Link>
            <Link className="btn-ghost" to="/faq">Baca FAQ</Link>
          </div>
        </div>
      </section>
    </>
  )
}
