import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import multer from 'multer'
import { pool } from './db.js'
import { wrap } from './auth.js'
import { PUBLIC_DIR } from './upload.js'
import akun from './routes/akun.js'
import publik from './routes/publik.js'
import pendaftaran from './routes/pendaftaran.js'
import admin from './routes/admin.js'

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())
app.use('/storage', express.static(PUBLIC_DIR)) // hanya folder publik, bukan folder privat

app.get('/api/health', wrap(async (req, res) => {
  await pool.query('SELECT 1')
  res.json({ ok: true, pesan: 'React, Express, dan database sudah tersambung!' })
}))

app.use('/api', akun)
app.use('/api', publik)
app.use('/api', pendaftaran)
app.use('/api/admin', admin)

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError)
    return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'File terlalu besar (maks. 5 MB).' : 'Upload gagal.' })
  if (err.status) return res.status(err.status).json({ message: err.message })
  console.error(err)
  res.status(500).json({ message: 'Terjadi kesalahan di server.' })
})

const port = process.env.PORT || 5000
app.listen(port, () => console.log(`Server berjalan di http://localhost:${port}`))
