// Ikon garis sederhana (24x24). Pakai: <Icon name="home" />
const P = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5M9 21v-6h6v6" /></>,
  kerja: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  galeri: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m21 16-5-5-8 8" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  akun: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  dua: <><rect x="3" y="4" width="8" height="8" rx="2" /><rect x="13" y="12" width="8" height="8" rx="2" /><path d="M7 16v4h4M17 8V4h-4" /></>,
  status: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.8L16.5 9" /></>,
  surat: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  panah: <path d="M5 12h14M13 6l6 6-6 6" />,
  kiri: <path d="m15 6-6 6 6 6" />,
  kanan: <path d="m9 6 6 6-6 6" />,
  cari: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  tutup: <path d="M6 6l12 12M18 6 6 18" />,
  matahari: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  bulan: <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />,
  plus: <path d="M12 5v14M5 12h14" />,
}

export default function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  )
}
