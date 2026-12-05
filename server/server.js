
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '261005',
  database: process.env.DB_NAME || 'magang',
});

app.get('/api/tes', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ pesan: 'React, Express, dan database sudah tersambung!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: 'Database gagal tersambung' });
  }
});

app.listen(3000, () => console.log('Server jalan di http://localhost:3000'));