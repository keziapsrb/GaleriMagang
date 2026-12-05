import { useEffect } from 'react'

// Tambah class "in" pada elemen .rv saat masuk layar (delay lewat style --d).
// Elemen .rv yang muncul belakangan (misalnya kartu dari API) ikut diamati otomatis.
export default function useReveal(ref) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = new WeakSet()

    if (reduce || !('IntersectionObserver' in window)) {
      const showAll = () => root.querySelectorAll('.rv').forEach((el) => el.classList.add('in'))
      showAll()
      const mo = new MutationObserver(showAll)
      mo.observe(root, { childList: true, subtree: true })
      return () => mo.disconnect()
    }

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }
    )
    const scan = () => root.querySelectorAll('.rv:not(.in)').forEach((el) => {
      if (!seen.has(el)) { seen.add(el); io.observe(el) }
    })
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [ref])
}
