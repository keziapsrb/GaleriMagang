import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const { state } = useLocation()
  const [form, setForm] = useState({ nama: '', email: '', password: '' })
  const [error, setError] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await register(form.email, form.password, form.nama)
      nav(state?.from || '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>Buat akun</h1>
      <input placeholder="Nama lengkap" value={form.nama} onChange={set('nama')} required />
      <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
      <input type="password" placeholder="Kata sandi (min. 6 karakter)" minLength={6}
             value={form.password} onChange={set('password')} required />
      {error && <p role="alert">{error}</p>}
      <button type="submit">Buat akun</button>
      <p>Sudah punya akun? <Link to="/login" state={state}>Masuk</Link></p>
    </form>
  )
}
