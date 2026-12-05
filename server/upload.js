import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import multer from 'multer'
import { fileURLToPath } from 'url'
import { fail } from './auth.js'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
export const PRIVATE_DIR = path.join(ROOT, 'uploads', 'private') // CV, KTP, LOA, sertifikat
export const PUBLIC_DIR = path.join(ROOT, 'uploads', 'public')   // foto galeri
fs.mkdirSync(PRIVATE_DIR, { recursive: true })
fs.mkdirSync(PUBLIC_DIR, { recursive: true })

const BOLEH = ['.pdf', '.jpg', '.jpeg', '.png']

export const privateUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(PRIVATE_DIR, String(req.user.id))
      fs.mkdirSync(dir, { recursive: true })
      cb(null, dir)
    },
    filename: (req, file, cb) =>
      cb(null, crypto.randomBytes(16).toString('hex') + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    BOLEH.includes(path.extname(file.originalname).toLowerCase())
      ? cb(null, true)
      : cb(fail(400, 'Format file harus PDF, JPG, atau PNG.')),
})

// Path relatif yang disimpan di database
export const relPath = (file) => path.relative(PRIVATE_DIR, file.path).split(path.sep).join('/')
export const hapusFile = (file) => file && fs.rm(file.path, { force: true }, () => {})

export function kirimBerkas(res, rel) {
  const full = path.resolve(PRIVATE_DIR, rel)
  if (!full.startsWith(PRIVATE_DIR + path.sep) || !fs.existsSync(full)) throw fail(404, 'Berkas tidak ditemukan.')
  res.sendFile(full)
}
