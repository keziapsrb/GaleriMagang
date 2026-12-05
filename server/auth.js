import 'dotenv/config'
import jwt from 'jsonwebtoken'
import { pool } from './db.js'

const SECRET = process.env.JWT_SECRET
if (!SECRET) throw new Error('JWT_SECRET belum diisi di server/.env')

export const fail = (status, message) => Object.assign(new Error(message), { status })
export const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next)
export const signToken = (id) => jwt.sign({ id }, SECRET, { expiresIn: '7d' })

// Cek token, lalu ambil data terbaru dari database (role tidak dipercaya dari token)
export const auth = wrap(async (req, res, next) => {
  const h = req.headers.authorization || ''
  if (!h.startsWith('Bearer ')) throw fail(401, 'Silakan login dulu.')
  let id
  try { id = jwt.verify(h.slice(7), SECRET).id } catch { throw fail(401, 'Sesi tidak valid, silakan login ulang.') }
  const [[u]] = await pool.query(
    'SELECT id, nama_lengkap, email, no_hp, alamat, asal_instansi, nim_nik, role FROM users WHERE id = ?', [id])
  if (!u) throw fail(401, 'Akun tidak ditemukan.')
  req.user = u
  next()
})

export const adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : next(fail(403, 'Khusus admin.'))
