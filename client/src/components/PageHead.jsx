// Kepala halaman untuk halaman dalam (bukan beranda): judul pendek + satu kalimat.
export default function PageHead({ kick, title, sub }) {
  return (
    <section className="phead">
      <div className="wrap head">
        <span className="kick">{kick}</span>
        <h1 className="h2 big">{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
    </section>
  )
}
