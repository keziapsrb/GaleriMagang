import { useEffect, useRef, useState } from 'react'
import Icon from './Icons'

function geser(el, arah) {
  if (!el || !el.firstElementChild) return
  const gap = parseFloat(getComputedStyle(el).columnGap || 16)
  const langkah = el.firstElementChild.getBoundingClientRect().width + gap
  const maks = el.scrollWidth - el.clientWidth
  if (arah > 0 && el.scrollLeft >= maks - 4) el.scrollTo({ left: 0, behavior: 'smooth' })
  else if (arah < 0 && el.scrollLeft <= 4) el.scrollTo({ left: maks, behavior: 'smooth' })
  else el.scrollBy({ left: arah * langkah, behavior: 'smooth' })
}

// Carousel geser (scroll-snap): bisa di-swipe di HP, tombol di desktop,
// otomatis jalan, berhenti saat disentuh/di-hover, dan mati jika prefers-reduced-motion.
export default function Carousel({ children, count }) {
  const ref = useRef(null)
  const [jeda, setJeda] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || jeda || count < 2) return
    const t = setInterval(() => geser(ref.current, 1), 4500)
    return () => clearInterval(t)
  }, [jeda, count])

  return (
    <div className="car"
         onMouseEnter={() => setJeda(true)} onMouseLeave={() => setJeda(false)}
         onFocus={() => setJeda(true)} onBlur={() => setJeda(false)}
         onTouchStart={() => setJeda(true)} onTouchEnd={() => setJeda(false)}>
      {count > 1 && (
        <>
          <button type="button" className="car-btn prev" aria-label="Sebelumnya" onClick={() => geser(ref.current, -1)}><Icon name="kiri" /></button>
          <button type="button" className="car-btn next" aria-label="Berikutnya" onClick={() => geser(ref.current, 1)}><Icon name="kanan" /></button>
        </>
      )}
      <div className="car-track" ref={ref}>{children}</div>
    </div>
  )
}
