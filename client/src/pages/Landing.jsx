import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { publicFileUrl } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import Icon from '../components/Icons'
import Carousel from '../components/Carousel'
import LowonganCard from '../components/LowonganCard'
import { KEUNGGULAN } from '../data/konten'

/* Beranda = ringkasan. Detail ada di halaman masing-masing (Tentang, Lowongan, Galeri, FAQ). */

const SAMPLE_GALERI = Array.from({ length: 6 }, (_, i) => ({ id: `s${i}`, judul: `Dokumentasi kegiatan ${i + 1}` }))
const SAMPLE_TESTI = [
  { id: 's1', nama: 'Nama Peserta', asal_instansi: 'Asal kampus', pengalaman: 'Contoh pengalaman magang. Diganti testimoni asli yang sudah disetujui admin.' },
]

// Pecah teks jadi huruf-huruf untuk animasi headline
function Split({ text, start = 0 }) {
  let i = start
  return text.split(' ').map((word, wi, arr) => (
    <span key={wi}>
      <span className="w">
        {word.split('').map((ch, ci) => <span className="ch" style={{ '--i': i++ }} key={ci}>{ch}</span>)}
      </span>
      {wi < arr.length - 1 && ' '}
    </span>
  ))
}

function Flip({ k }) {
  const [on, setOn] = useState(false)
  return (
    <button type="button" className={`flip rv ${on ? 'on' : ''}`} onClick={() => setOn(!on)}
            aria-pressed={on} style={{ '--d': `${k.i * 0.08}s` }}>
      <span className="flip-in">
        <span className="flip-f front"><i><Icon name={k.ikon} size={30} /></i><b>{k.judul}</b></span>
        <span className="flip-f back"><b>{k.judul}</b><small>{k.isi}</small></span>
      </span>
    </button>
  )
}

export default function Landing() {
  const { user } = useAuth()
  const [ready, setReady] = useState(false)
  const [tab, setTab] = useState('magang')
  const [lowongan, setLowongan] = useState([])
  const [galeri, setGaleri] = useState([])
  const [testi, setTesti] = useState([])
  const [muat, setMuat] = useState(true)

  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => setReady(true))) }, [])

  useEffect(() => {
    (async () => {
      const [l, g, t] = await Promise.allSettled([api.get('/lowongan'), api.get('/galeri'), api.get('/testimoni')])
      if (l.status === 'fulfilled' && Array.isArray(l.value)) setLowongan(l.value.filter((x) => x.status === 'buka'))
      if (g.status === 'fulfilled' && Array.isArray(g.value)) setGaleri(g.value.map((x) => ({ ...x, url: publicFileUrl(x.path_foto) })))
      if (t.status === 'fulfilled' && Array.isArray(t.value)) setTesti(t.value.slice(0, 6))
      setMuat(false)
    })()
  }, [])

  const list = lowongan.filter((x) => x.tipe === tab).slice(0, 3)
  const tampilGaleri = galeri.length ? galeri : SAMPLE_GALERI
  const strip = [...tampilGaleri, ...tampilGaleri]
  const tampilTesti = testi.length ? testi : SAMPLE_TESTI
  const frames = galeri.slice(0, 3)

  return (
    <>
      <section className="hero" id="atas">
        <svg className="wave" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path className="w1" d="M-60 660 C200 420 400 220 600 230 S1000 560 1440 640 S1900 420 2160 330" />
          <path className="w2" d="M-60 660 C200 420 400 220 600 230 S1000 560 1440 640 S1900 420 2160 330" />
        </svg>
        <div className="wrap hero-grid">
          <div className="hero-txt">
            <h1 className={`h1 ${ready ? 'in' : ''}`} aria-label="Lihat dulu pengalamannya, lalu daftar">
              <span aria-hidden="true"><Split text="LIHAT DULU PENGALAMANNYA" /></span>
              <span className="acc-line" aria-hidden="true">
                <span className="selbox"><Split text="LALU DAFTAR" start={24} /><i /><i /><i /><i /></span>
              </span>
            </h1>
            <p className="hero-p rv" style={{ '--d': '.5s' }}>Foto dan cerita peserta, plus lowongan magang dan pekerjaan.</p>
            <div className="hero-cta rv" style={{ '--d': '.65s' }}>
              <Link className="btn" to={user ? '/daftar' : '/register'}>Daftar Sekarang</Link>
              <Link className="btn-ghost" to="/galeri">Lihat Galeri</Link>
            </div>
          </div>

          <div className="hero-vis rv" style={{ '--d': '.35s' }} aria-hidden="true">
            {[0, 1, 2].map((n) => (
              <div className={`frame f${n}`} key={n}>
                {frames[n]?.url && <img src={frames[n].url} alt="" />}
              </div>
            ))}
            {lowongan.length > 0 && <div className="badge b1"><b>{lowongan.length}</b> lowongan dibuka</div>}
            {galeri.length > 0 && <div className="badge b2"><b>{galeri.length}</b> dokumentasi</div>}
          </div>
        </div>
      </section>

      <section className="sec bg2">
        <div className="wrap">
          <div className="head rv"><span className="kick">Kenapa Galeri Magang</span><h2 className="h2">Lebih dari sekadar formulir</h2></div>
          <div className="flips">
            {KEUNGGULAN.map((k, i) => <Flip key={k.judul} k={{ ...k, i }} />)}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap head rv">
          <span className="kick">Galeri</span>
          <h2 className="h2">Begini Rasanya Magang di Sini</h2>
        </div>
        <div className="strip rv" aria-label="Galeri foto kegiatan magang">
          <div className="strip-in">
            {strip.map((g, i) => (
              <figure className="shot" key={`${g.id}-${i}`} aria-hidden={i >= tampilGaleri.length}>
                {g.url && <img src={g.url} alt={g.judul} loading="lazy" />}
                <figcaption>{g.judul}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div className="more-row rv"><Link className="btn-ghost" to="/galeri">Lihat semua galeri <Icon name="panah" size={18} /></Link></div>
      </section>

      <section className="sec bg2">
        <div className="wrap">
          <div className="head rv"><span className="kick">Lowongan</span><h2 className="h2">Pilih Peluangmu</h2></div>
          <div className="tabs rv" role="tablist" aria-label="Jenis lowongan">
            {['magang', 'pekerjaan'].map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
                {t === 'magang' ? 'Magang' : 'Pekerjaan'}
              </button>
            ))}
          </div>
          <div className="cards">
            {!muat && list.length === 0 && <p className="empty">Belum ada lowongan {tab} yang dibuka.</p>}
            {list.map((l, i) => <LowonganCard key={l.id} l={l} delay={i * 0.08} />)}
          </div>
          <div className="more-row rv"><Link className="btn-ghost" to={`/lowongan?tipe=${tab}`}>Lihat semua lowongan {tab} <Icon name="panah" size={18} /></Link></div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap head rv"><span className="kick">Pengalaman Peserta</span><h2 className="h2">Kata Mereka</h2></div>
        <div className="wrap rv">
          <Carousel count={tampilTesti.length}>
            {tampilTesti.map((t) => (
              <figure className="quote" key={t.id}>
                <p>{t.pengalaman}</p>
                <small>{t.nama}{t.asal_instansi ? `, ${t.asal_instansi}` : ''}</small>
              </figure>
            ))}
          </Carousel>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap rv">
          <h2 className="h2">Siap mulai?</h2>
          <p className="sub">Buat akun, pilih lowongan, kirim berkas. Selesai dalam beberapa menit.</p>
          <div className="hero-cta">
            <Link className="btn" to={user ? '/daftar' : '/register'}>Daftar Sekarang</Link>
            <Link className="btn-ghost" to="/faq">Baca FAQ</Link>
          </div>
        </div>
      </section>
    </>
  )
}
