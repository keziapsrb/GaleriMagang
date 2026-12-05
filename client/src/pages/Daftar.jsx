import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getLowongan, getJurusan, getJenisDokumen, kirimPendaftaran,
} from '../services/pendaftaran'

export default function Daftar() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [sp] = useSearchParams()

  const [jenis, setJenis] = useState(sp.get('jenis') === 'pekerjaan' ? 'pekerjaan' : 'magang') // 'magang' | 'pekerjaan'
  const [lowongan, setLowongan] = useState([])
  const [jurusan, setJurusan] = useState([])
  const [dokumenList, setDokumenList] = useState([])
  const [lowonganId, setLowonganId] = useState('')
  const [jurusanId, setJurusanId] = useState('')
  const [files, setFiles] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { getJurusan().then(setJurusan) }, [])

  // Muat ulang lowongan & dokumen wajib saat jenis berubah
  useEffect(() => {
    setLowonganId(''); setFiles({})
    getLowongan(jenis).then((l) => {
      setLowongan(l)
      // Pilih otomatis lowongan dari link (?lowongan=ID) bila cocok dengan jenisnya
      const dipilih = sp.get('lowongan')
      if (dipilih && l.some((x) => String(x.id) === dipilih)) setLowonganId(dipilih)
    })
    getJenisDokumen(jenis).then(setDokumenList)
  }, [jenis])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    const kurang = dokumenList.filter((d) => d.wajib && !files[d.id])
    if (kurang.length) {
      setError(`Dokumen wajib belum diunggah: ${kurang.map((d) => d.nama).join(', ')}`)
      return
    }

    setBusy(true)
    try {
      await kirimPendaftaran({
        userId: user.id, jenis,
        lowonganId: Number(lowonganId),
        jurusanId: jurusanId ? Number(jurusanId) : null,
        files,
      })
      nav('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>Form pendaftaran</h1>

      <fieldset>
        <legend>Jenis pendaftaran</legend>
        <label><input type="radio" checked={jenis === 'magang'}
               onChange={() => setJenis('magang')} /> Magang</label>
        <label><input type="radio" checked={jenis === 'pekerjaan'}
               onChange={() => setJenis('pekerjaan')} /> Pekerjaan</label>
      </fieldset>

      {jenis === 'magang' && (
        <select value={jurusanId} onChange={(e) => setJurusanId(e.target.value)} required>
          <option value="">Pilih jurusan</option>
          {jurusan.map((j) => <option key={j.id} value={j.id}>{j.nama}</option>)}
        </select>
      )}

      <select value={lowonganId} onChange={(e) => setLowonganId(e.target.value)} required>
        <option value="">Pilih lowongan</option>
        {lowongan.map((l) => <option key={l.id} value={l.id}>{l.judul}</option>)}
      </select>

      {dokumenList.map((d) => (
        <label key={d.id}>
          {d.nama} {d.wajib ? '(wajib)' : '(opsional)'}
          <input type="file" accept=".pdf,.jpg,.jpeg,.png"
                 onChange={(e) => setFiles({ ...files, [d.id]: e.target.files[0] })} />
        </label>
      ))}

      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy}>
        {busy ? 'Mengirim...' : 'Kirim pendaftaran'}
      </button>
    </form>
  )
}
