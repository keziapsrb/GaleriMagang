import { Router } from 'express'
import { pool } from '../db.js'
import { auth, adminOnly, wrap, fail } from '../auth.js'
import { privateUpload, relPath, hapusFile } from '../upload.js'

const router = Router()
router.use(auth, adminOnly) // semua route di bawah ini khusus admin

const STATUS = ['diajukan', 'diproses', 'diterima', 'ditolak', 'selesai']

router.get('/pendaftaran', wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT p.*, u.nama_lengkap, u.email, l.judul
       FROM pendaftaran p JOIN users u ON u.id = p.user_id JOIN lowongan l ON l.id = p.lowongan_id
      ORDER BY p.created_at DESC`)
  const [docs] = await pool.query(
    `SELECT d.id, d.pendaftaran_id, d.nama_file, jd.nama
       FROM dokumen d JOIN jenis_dokumen jd ON jd.id = d.jenis_dokumen_id`)
  res.json(rows.map(({ nama_lengkap, email, judul, ...p }) => ({
    ...p,
    user: { nama_lengkap, email },
    lowongan: { judul },
    dokumen: docs.filter((d) => d.pendaftaran_id === p.id)
      .map((d) => ({ id: d.id, nama_file: d.nama_file, jenis_dokumen: { nama: d.nama } })),
  })))
}))

router.patch('/pendaftaran/:id', wrap(async (req, res) => {
  const { status, catatan_admin } = req.body
  if (!STATUS.includes(status)) throw fail(400, 'Status tidak valid.')
  const [[p]] = await pool.query('SELECT jenis FROM pendaftaran WHERE id = ?', [req.params.id])
  if (!p) throw fail(404, 'Pendaftaran tidak ditemukan.')
  if (status === 'selesai' && p.jenis !== 'magang') throw fail(400, 'Status "selesai" hanya untuk magang.')
  await pool.query('UPDATE pendaftaran SET status = ?, catatan_admin = ? WHERE id = ?',
    [status, catatan_admin ?? null, req.params.id])
  res.json({ ok: true })
}))

// LOA & sertifikat: file diunggah admin (field "file"), nomor surat diisi manual
const dokumenResmi = (tabel, kolomNomor, statusBoleh) => [
  privateUpload.single('file'),
  wrap(async (req, res) => {
    try {
      if (!req.file) throw fail(400, 'File wajib diunggah.')
      const [[p]] = await pool.query('SELECT jenis, status FROM pendaftaran WHERE id = ?', [req.params.pendaftaranId])
      if (!p) throw fail(404, 'Pendaftaran tidak ditemukan.')
      if (p.jenis !== 'magang') throw fail(400, 'Hanya untuk pendaftaran magang.')
      if (!statusBoleh.includes(p.status)) throw fail(400, `Status pendaftaran harus: ${statusBoleh.join(' / ')}.`)
      await pool.query(
        `INSERT INTO ${tabel} (pendaftaran_id, ${kolomNomor}, path_file, tanggal_terbit) VALUES (?,?,?,?)
         ON DUPLICATE KEY UPDATE ${kolomNomor} = VALUES(${kolomNomor}), path_file = VALUES(path_file), tanggal_terbit = VALUES(tanggal_terbit)`,
        [req.params.pendaftaranId, req.body.nomor || null, relPath(req.file), req.body.tanggal_terbit || null])
      res.status(201).json({ ok: true })
    } catch (e) { hapusFile(req.file); throw e }
  }),
]
router.post('/loa/:pendaftaranId', ...dokumenResmi('loa', 'nomor_surat', ['diterima', 'selesai']))
router.post('/sertifikat/:pendaftaranId', ...dokumenResmi('sertifikat', 'nomor', ['selesai']))

// Lowongan (hanya kolom yang diizinkan)
const KOLOM = ['tipe', 'judul', 'kategori', 'deskripsi', 'persyaratan', 'lokasi', 'kuota', 'deadline', 'path_gambar', 'status']
const ambil = (body) => Object.fromEntries(KOLOM.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]))

router.get('/lowongan', wrap(async (req, res) =>
  res.json((await pool.query('SELECT * FROM lowongan ORDER BY created_at DESC'))[0])))
router.post('/lowongan', wrap(async (req, res) => {
  const d = ambil(req.body)
  if (!d.tipe || !d.judul) throw fail(400, 'Tipe dan judul wajib diisi.')
  const [r] = await pool.query('INSERT INTO lowongan SET ?', [d])
  res.status(201).json({ id: r.insertId })
}))
router.patch('/lowongan/:id', wrap(async (req, res) => {
  const d = ambil(req.body)
  if (!Object.keys(d).length) throw fail(400, 'Tidak ada data yang diubah.')
  await pool.query('UPDATE lowongan SET ? WHERE id = ?', [d, req.params.id])
  res.json({ ok: true })
}))

router.post('/jurusan', wrap(async (req, res) => {
  if (!String(req.body.nama || '').trim()) throw fail(400, 'Nama jurusan wajib diisi.')
  const [r] = await pool.query('INSERT INTO jurusan (nama) VALUES (?)', [req.body.nama.trim()])
  res.status(201).json({ id: r.insertId })
}))

export default router
