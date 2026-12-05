import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { pool } from '../db.js'
import { auth, wrap, fail, signToken } from '../auth.js'

const router = Router()

router.post('/register', wrap(async (req, res) => {
  const { nama_lengkap, email, password } = req.body
  const em = String(email || '').trim().toLowerCase()
  if (!String(nama_lengkap || '').trim() || !/^\S+@\S+\.\S+$/.test(em) || String(password || '').length < 6)
    throw fail(400, 'Isi nama, email yang valid, dan kata sandi minimal 6 karakter.')

  const [[ada]] = await pool.query('SELECT id FROM users WHERE email = ?', [em])
  if (ada) throw fail(409, 'Email sudah terdaftar.')

  // role selalu "pendaftar"; tidak pernah diambil dari body
  const hash = await bcrypt.hash(password, 10)
  const [r] = await pool.query(
    'INSERT INTO users (nama_lengkap, email, password_hash) VALUES (?,?,?)',
    [nama_lengkap.trim(), em, hash])
  res.status(201).json({
    token: signToken(r.insertId),
    user: { id: r.insertId, nama_lengkap: nama_lengkap.trim(), email: em, role: 'pendaftar' },
  })
}))

router.post('/login', wrap(async (req, res) => {
  const em = String(req.body.email || '').trim().toLowerCase()
  const [[u]] = await pool.query('SELECT * FROM users WHERE email = ?', [em])
  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.password_hash)))
    throw fail(401, 'Email atau kata sandi salah.')
  const { password_hash, ...user } = u
  res.json({ token: signToken(u.id), user })
}))

router.get('/me', auth, (req, res) => res.json(req.user))
router.post('/logout', (req, res) => res.status(204).end())

export default router
