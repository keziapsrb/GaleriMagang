import { Router } from 'express'
import { pool } from '../db.js'
import { auth, wrap, fail } from '../auth.js'
import { privateUpload, relPath, hapusFile, kirimBerkas } from '../upload.js'

const router = Router()

// Kirim pendaftaran + dokumen dalam satu request (field file: dokumen[<jenis_dokumen_id>])
router.post('/pendaftaran', auth, privateUpload.any(), wrap(async (req, res) => {
  const files = req.files ?? []
  const conn = await pool.getConnection()
  try {
    const { lowongan_id, jenis, jurusan_id } = req.body
    const [[low]] = await conn.query('SELECT id, tipe, status FROM lowongan WHERE id = ?', [lowongan_id])
    if (!low || low.status !== 'buka') throw fail(400, 'Lowongan tidak tersedia.')
    if (low.tipe !== jenis) throw fail(400, 'Jenis pendaftaran tidak sesuai dengan lowongan.')
    if (jenis === 'magang' && !jurusan_id) throw fail(400, 'Jurusan wajib dipilih untuk magang.')

    const byId = {}
    for (const f of files) {
      const m = /^dokumen\[(\d+)\]$/.exec(f.fieldname)
      if (m) byId[m[1]] = f
    }
    const [jd] = await conn.query('SELECT id, nama, wajib FROM jenis_dokumen WHERE untuk = ?', [jenis])
    const kurang = jd.filter((d) => d.wajib && !byId[d.id]).map((d) => d.nama)
    if (kurang.length) throw fail(400, `Dokumen wajib belum diunggah: ${kurang.join(', ')}`)

    await conn.beginTransaction()
    const [r] = await conn.query(
      'INSERT INTO pendaftaran (user_id, lowongan_id, jenis, jurusan_id) VALUES (?,?,?,?)',
      [req.user.id, low.id, jenis, jenis === 'magang' ? jurusan_id : null])
    const dipakai = new Set()
    for (const d of jd) {
      const f = byId[d.id]
      if (!f) continue
      dipakai.add(f)
      await conn.query(
        'INSERT INTO dokumen (pendaftaran_id, jenis_dokumen_id, path_file, nama_file) VALUES (?,?,?,?)',
        [r.insertId, d.id, relPath(f), f.originalname])
    }
    await conn.commit()
    files.filter((f) => !dipakai.has(f)).forEach(hapusFile) // buang file yang tidak dikenali
    res.status(201).json({ id: r.insertId })
  } catch (e) {
    await conn.rollback().catch(() => {})
    files.forEach(hapusFile)
    throw e
  } finally {
    conn.release()
  }
}))

router.get('/pendaftaran/saya', auth, wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT p.*, l.judul AS l_judul, l.tipe AS l_tipe, loa.id AS loa_id, s.id AS sert_id
       FROM pendaftaran p
       JOIN lowongan l ON l.id = p.lowongan_id
       LEFT JOIN loa ON loa.pendaftaran_id = p.id
       LEFT JOIN sertifikat s ON s.pendaftaran_id = p.id
      WHERE p.user_id = ? ORDER BY p.created_at DESC`, [req.user.id])
  res.json(rows.map(({ l_judul, l_tipe, loa_id, sert_id, ...p }) => ({
    ...p,
    lowongan: { judul: l_judul, tipe: l_tipe },
    loa: loa_id ? { id: loa_id } : null,
    sertifikat: sert_id ? { id: sert_id } : null,
  })))
}))

// Unduh berkas privat: hanya pemilik pendaftaran atau admin
const unduh = (tabel) => wrap(async (req, res) => {
  const [[r]] = await pool.query(
    `SELECT t.path_file, p.user_id FROM ${tabel} t JOIN pendaftaran p ON p.id = t.pendaftaran_id WHERE t.id = ?`,
    [req.params.id])
  if (!r || (r.user_id !== req.user.id && req.user.role !== 'admin')) throw fail(404, 'Berkas tidak ditemukan.')
  kirimBerkas(res, r.path_file)
})
router.get('/dokumen/:id/unduh', auth, unduh('dokumen'))
router.get('/loa/:id/unduh', auth, unduh('loa'))
router.get('/sertifikat/:id/unduh', auth, unduh('sertifikat'))

export default router
