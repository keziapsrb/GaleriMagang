import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../lib/api'
import Icon from '../components/Icons'
import PageHead from '../components/PageHead'
import LowonganCard from '../components/LowonganCard'

const TABS = [['semua', 'Semua'], ['magang', 'Magang'], ['pekerjaan', 'Pekerjaan']]

// Filter disimpan di URL (?tipe=magang&q=...&kat=...) supaya link dari beranda
// langsung membuka tab yang benar dan hasil filter bisa dibagikan.
export default function Lowongan() {
  const [sp, setSp] = useSearchParams()
  const tipe = TABS.some(([k]) => k === sp.get('tipe')) ? sp.get('tipe') : 'semua'
  const q = sp.get('q') || ''
  const kat = sp.get('kat') || ''

  const [data, setData] = useState([])
  const [muat, setMuat] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/lowongan')
      .then((r) => setData(Array.isArray(r) ? r.filter((x) => x.status === 'buka') : []))
      .catch(() => setError('Lowongan belum bisa dimuat. Pastikan server berjalan.'))
      .finally(() => setMuat(false))
  }, [])

  const ubah = (k, v) => {
    const n = new URLSearchParams(sp)
    if (v && v !== 'semua') n.set(k, v); else n.delete(k)
    setSp(n, { replace: true })
  }

  const kategori = useMemo(
    () => [...new Set(data.filter((x) => tipe === 'semua' || x.tipe === tipe).map((x) => x.kategori).filter(Boolean))],
    [data, tipe])

  const hasil = data.filter((x) => {
    if (tipe !== 'semua' && x.tipe !== tipe) return false
    if (kat && x.kategori !== kat) return false
    const s = q.trim().toLowerCase()
    return !s || `${x.judul} ${x.deskripsi || ''} ${x.lokasi || ''} ${x.kategori || ''}`.toLowerCase().includes(s)
  })

  return (
    <>
      <PageHead kick="Lowongan" title="Magang dan Pekerjaan" sub="Pilih yang sesuai, lalu daftar langsung dari sini." />
      <section className="sec tight">
        <div className="wrap">
          <div className="filters rv">
            <label className="search">
              <Icon name="cari" size={18} />
              <input type="search" placeholder="Cari judul, lokasi, atau kategori" value={q}
                     onChange={(e) => ubah('q', e.target.value)} />
            </label>
            <div className="tabs" role="tablist" aria-label="Jenis lowongan">
              {TABS.map(([k, label]) => (
                <button key={k} role="tab" aria-selected={tipe === k} onClick={() => { ubah('tipe', k); ubah('kat', '') }}>{label}</button>
              ))}
            </div>
          </div>
          {kategori.length > 0 && (
            <div className="chips rv" aria-label="Kategori">
              <button type="button" aria-pressed={!kat} onClick={() => ubah('kat', '')}>Semua kategori</button>
              {kategori.map((k) => <button type="button" key={k} aria-pressed={kat === k} onClick={() => ubah('kat', k)}>{k}</button>)}
            </div>
          )}

          {error && <p className="empty" role="alert">{error}</p>}
          <div className="cards">
            {!muat && !error && hasil.length === 0 && <p className="empty">Tidak ada lowongan yang cocok.</p>}
            {hasil.map((l, i) => <LowonganCard key={l.id} l={l} delay={(i % 3) * 0.08} />)}
          </div>
        </div>
      </section>
    </>
  )
}
