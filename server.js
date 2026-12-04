require('dotenv').config();
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const db = require('./config/mariadb');
const { resetDatabase } = require('./database/reset');
const { attachUserMiddleware } = require('./src/middlewares/auth.middleware');
const routes = require('./src/routes');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

// View Engine Setup (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(attachUserMiddleware);

// Routes
app.use('/', routes);

// 404 Handler
app.use((req, res) => {
  res.status(404).render('shop/error', {
    title: '404 Halaman Tidak Ditemukan',
    message: `Endpoint ${req.originalUrl} tidak tersedia di server VulnMart.`
  });
});

// Auto-check & inisialisasi database MariaDB saat startup
async function initMariaDbIfNeeded() {
  try {
    await db.pool.query('SELECT 1 FROM users LIMIT 1');
    console.log('✅ [MariaDB] Terhubung ke database vulnmart_db dengan sukses!');
  } catch (err) {
    console.log('⚙️  [MariaDB] Mencoba auto-setup database vulnmart_db (schema.sql & seed.sql)...');
    try {
      await resetDatabase();
      console.log('✅ [MariaDB] Auto-setup schema.sql & seed.sql berhasil!');
    } catch (setupErr) {
      console.warn('\n⚠️  [MariaDB Connection Error]: ' + setupErr.message);
      console.warn('--------------------------------------------------------------');
      console.warn('👉 Jika MariaDB Anda memakai password atau port berbeda di DBeaver:');
      console.warn('   Buka file p1/.env lalu sesuaikan DB_PORT, DB_USER, dan DB_PASS.');
      console.warn('--------------------------------------------------------------\n');
    }
  }
}

// Default ke localhost. Container memakai HOST=0.0.0.0 agar port bisa dipublikasikan.
app.listen(PORT, HOST, async () => {
  console.log('==============================================================');
  console.log(`🛡️  VULNMART WEB SECURITY LAB AKTIF DI : http://${HOST}:${PORT}`);
  console.log(`📊 SCOREBOARD & PANEL LAB             : http://127.0.0.1:${PORT}/lab/scoreboard`);
  console.log('==============================================================');
  await initMariaDbIfNeeded();
});
