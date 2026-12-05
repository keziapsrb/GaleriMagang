import { useCallback, useState } from 'react'

const KEY = 'gm_theme'
const baca = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

// Tema disimpan di atribut data-theme pada <html> (diatur lebih awal oleh skrip di index.html
// supaya tidak berkedip) dan diingat di localStorage.
export default function useTheme() {
  const [tema, setTema] = useState(baca)
  const toggle = useCallback(() => {
    const baru = baca() === 'light' ? 'dark' : 'light'
    document.documentElement.dataset.theme = baru
    try { localStorage.setItem(KEY, baru) } catch { /* mode privat: tema tidak diingat */ }
    setTema(baru)
  }, [])
  return { tema, toggle }
}
