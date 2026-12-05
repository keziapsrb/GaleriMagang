import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const { state } = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
      nav(state?.from || '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Email atau kata sandi salah.')
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>Masuk</h1>
      <input type="email" placeholder="Email" value={email}
             onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Kata sandi" value={password}
             onChange={(e) => setPassword(e.target.value)} required />
      {error && <p role="alert">{error}</p>}
      <button type="submit">Masuk</button>
      <p>Belum punya akun? <Link to="/register" state={state}>Daftar</Link></p>
    </form>
  )
}
