import { useCallback, useEffect, useState } from 'react'
import api, { publicFileUrl } from '../lib/api'
import Icon from '../components/Icons'
import PageHead from '../components/PageHead'

const tgl = (d) => { try { return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) } catch { return '' } }

export default function Galeri() {
  const [data, setData] = useState([])
  const [muat, setMuat] = useState(true)
  const [error, setError] = useState('')
  const [kat, setKat] = useState('')
  const [buka, setBuka] = useState(null) // indeks foto yang dibuka di lightbox

  useEffect(() => {
    api.get('/galeri')
      .then((r) => setData((Array.isArray(r) ? r : []).map((x) => ({ ...x, url: publicFileUrl(x.path_foto) }))))
      .catch(() => setError('Galeri belum bisa dimuat. Pastikan server berjalan.'))
      .finally(() => setMuat(false))
  }, [])

  const kategori = [...new Set(data.map((x) => x.kategori).filter(Boolean))]
  const list = data.filter((x) => !kat || x.kategori === kat)

  const tutup = useCallback(() => setBuka(null), [])
  const gerak = useCallback((n) => setBuka((i) => (i === null ? i : (i + n + list.length) % list.length)), [list.length])

  useEffect(() => {
    if (buka === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') tutup()
      if (e.key === 'ArrowRight') gerak(1)
      if (e.key === 'ArrowLeft') gerak(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [buka, tutup, gerak])

  const aktif = buka !== null ? list[buka] : null

  return (
    <>
      <PageHead kick="Galeri" title="Dokumentasi Kegiatan" sub="Foto kegiatan magang dan kemitraan." />
      <section className="sec tight">
        <div className="wrap">
          {kategori.length > 0 && (
            <div className="chips rv" aria-label="Kategori">
              <button type="button" aria-pressed={!kat} onClick={() => setKat('')}>Semua</button>
              {kategori.map((k) => <button type="button" key={k} aria-pressed={kat === k} onClick={() => setKat(k)}>{k}</button>)}
            </div>
          )}
          {error && <p className="empty" role="alert">{error}</p>}
          {!muat && !error && list.length === 0 && <p className="empty">Belum ada dokumentasi.</p>}
          <div className="masonry">
            {list.map((g, i) => (
              <button type="button" className="tile rv" key={g.id} onClick={() => setBuka(i)} style={{ '--d': `${(i % 4) * 0.06}s` }}>
                <img src={g.url} alt={g.judul} loading="lazy" />
                <span className="tile-cap"><b>{g.judul}</b>{g.tanggal && <small>{tgl(g.tanggal)}</small>}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {aktif && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={aktif.judul} onClick={tutup}>
          <button type="button" className="lb-x" aria-label="Tutup" onClick={tutup}><Icon name="tutup" /></button>
          {list.length > 1 && <button type="button" className="lb-n prev" aria-label="Sebelumnya" onClick={(e) => { e.stopPropagation(); gerak(-1) }}><Icon name="kiri" /></button>}
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={aktif.url} alt={aktif.judul} />
            <figcaption>
              <b>{aktif.judul}</b>
              {(aktif.keterangan || aktif.deskripsi) && <p>{aktif.keterangan || aktif.deskripsi}</p>}
              {aktif.tanggal && <small>{tgl(aktif.tanggal)}</small>}
            </figcaption>
          </figure>
          {list.length > 1 && <button type="button" className="lb-n next" aria-label="Berikutnya" onClick={(e) => { e.stopPropagation(); gerak(1) }}><Icon name="kanan" /></button>}
        </div>
      )}
    </>
  )
}
