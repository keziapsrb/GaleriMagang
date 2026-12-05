import { useEffect, useState } from 'react';

function App() {
  const [pesan, setPesan] = useState('Menghubungkan...');

  useEffect(() => {
    fetch('http://localhost:3000/api/tes')
      .then((res) => res.json())
      .then((data) => setPesan(data.pesan))
      .catch(() => setPesan('Gagal tersambung ke server'));
  }, []);

  return <h1>{pesan}</h1>;
}

export default App;