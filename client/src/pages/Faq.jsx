import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHead from '../components/PageHead'
import { FAQ } from '../data/konten'

export default function Faq() {
  const [buka, setBuka] = useState(0)
  return (
    <>
      <PageHead kick="FAQ" title="Pertanyaan yang Sering Muncul" />
      <section className="sec tight">
        <div className="wrap narrow">
          {FAQ.map(([t, j], i) => (
            <div className={`acc rv ${buka === i ? 'on' : ''}`} key={t}>
              <button type="button" aria-expanded={buka === i} aria-controls={`faq-${i}`} onClick={() => setBuka(buka === i ? -1 : i)}>
                <span>{t}</span><i aria-hidden="true" />
              </button>
              <div className="acc-body" id={`faq-${i}`} role="region"><p>{j}</p></div>
            </div>
          ))}
          <p className="faq-end rv">Belum terjawab? Mulai dari <Link to="/tentang">halaman Tentang</Link> atau langsung <Link to="/register">daftar</Link>.</p>
        </div>
      </section>
    </>
  )
}
