// Satu-satunya tempat React berbicara dengan backend.
// Kalau alamat atau bentuk respons API berbeda, cukup ubah di sini
// dan di src/services/pendaftaran.js.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const TOKEN_KEY = 'gm_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY)

// URL file publik (foto galeri/testimoni)
export const publicFileUrl = (path) =>
  `${import.meta.env.VITE_FILE_URL || BASE.replace(/\/api\/?$/, '') + '/storage'}/${path}`

// Laravel sering membungkus respons dalam { data: ... }
const unwrap = (r) => (r && typeof r === 'object' && 'data' in r ? r.data : r)

async function request(method, path, body) {
  const headers = { Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let payload
  if (body instanceof FormData) payload = body
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const res = await fetch(BASE + path, { method, headers, body: payload })
  if (res.status === 401) setToken(null)

  if (!res.ok) {
    let msg = 'Terjadi kesalahan, coba lagi.'
    try {
      const j = await res.json()
      msg = j.message || Object.values(j.errors || {})[0]?.[0] || msg
    } catch { /* abaikan */ }
    throw new Error(msg)
  }
  if (res.status === 204) return null
  return unwrap(await res.json())
}

// Berkas privat (CV, KTP, LOA, sertifikat) butuh token, jadi diunduh sebagai blob
export async function bukaBerkas(path) {
  const w = window.open('', '_blank') // dibuka dulu agar tidak diblokir browser
  try {
    const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${getToken()}` } })
    if (!res.ok) throw new Error('Berkas tidak dapat dibuka.')
    w.location = URL.createObjectURL(await res.blob())
  } catch (e) {
    w?.close()
    throw e
  }
}

export default {
  get: (p) => request('GET', p),
  post: (p, b) => request('POST', p, b),
  patch: (p, b) => request('PATCH', p, b),
  del: (p) => request('DELETE', p),
}
