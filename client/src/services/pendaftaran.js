import api from '../lib/api'

/* ---------- Publik ---------- */
export const getLowongan = (tipe) => api.get(`/lowongan${tipe ? `?tipe=${tipe}` : ''}`)
export const getJurusan = () => api.get('/jurusan')
export const getJenisDokumen = (untuk) => api.get(`/jenis-dokumen?untuk=${untuk}`)

/* ---------- Pendaftar ---------- */
// files = { [jenis_dokumen_id]: File }. Dikirim satu kali sebagai multipart.
export function kirimPendaftaran({ jenis, lowonganId, jurusanId, files }) {
  const fd = new FormData()
  fd.append('lowongan_id', lowonganId)
  fd.append('jenis', jenis)
  if (jenis === 'magang' && jurusanId) fd.append('jurusan_id', jurusanId)
  Object.entries(files).forEach(([id, file]) => file && fd.append(`dokumen[${id}]`, file))
  return api.post('/pendaftaran', fd)
}
export const getPendaftaranSaya = () => api.get('/pendaftaran/saya')

/* ---------- Admin ---------- */
export const getPendaftaranAdmin = () => api.get('/admin/pendaftaran')
export const ubahStatusPendaftaran = (id, status, catatan_admin) =>
  api.patch(`/admin/pendaftaran/${id}`, { status, catatan_admin })
