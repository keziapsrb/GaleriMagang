import { Router } from 'express'
import { pool } from '../db.js'
import { wrap } from '../auth.js'

const router = Router()
const q = (sql, params) => wrap(async (req, res) => res.json((await pool.query(sql, params?.(req)))[0]))

router.get('/lowongan', q(
  `SELECT * FROM lowongan WHERE status = 'buka' AND (? IS NULL OR tipe = ?) ORDER BY created_at DESC`,
  (req) => [req.query.tipe ?? null, req.query.tipe ?? null]))
router.get('/jurusan', q('SELECT * FROM jurusan ORDER BY nama'))
router.get('/jenis-dokumen', q('SELECT * FROM jenis_dokumen WHERE untuk = ?', (req) => [req.query.untuk]))
router.get('/galeri', q('SELECT * FROM galeri WHERE tampil = 1 ORDER BY tanggal DESC, created_at DESC'))
router.get('/testimoni', q('SELECT id, nama, asal_instansi, pengalaman, path_foto FROM testimoni WHERE disetujui = 1 ORDER BY created_at DESC'))

export default router
