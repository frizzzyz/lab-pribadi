# 🛡️ VulnMart — Web Security Lab (Node.js + MariaDB)

**VulnMart** adalah platform latihan keamanan aplikasi web (*Realistic Vulnerable Web Application*) bertema **Toko Online & Dompet Digital** yang terinspirasi dari *OWASP Juice Shop* dan *DVWA*. Aplikasi ini dibangun menggunakan **Node.js (Express.js + EJS)** dan **MariaDB (`mysql2`)**.

---

## ✨ Fitur Utama Lab
1. **10 Modul Kerentanan Tersembunyi (OWASP Top 10)**:
   - **SQL Injection (Auth Bypass)** pada halaman Login (`/login`).
   - **UNION SQL Injection** pada pencarian katalog produk (`/?q=...`).
   - **Reflected & Stored XSS** pada pencarian dan ulasan produk (`/product/:id`).
   - **Broken Access Control (IDOR)** pada halaman detail invoice (`/orders/:id`).
   - **Mass Assignment (Privilege Escalation)** pada fitur Edit Profil (`/profile`).
   - **Business Logic Flaw (Price Tampering)** pada proses Checkout barang.
   - **Negative Transfer Logic Flaw & CSRF** pada fitur Transfer Saldo Dompet `VulnPay` (`/wallet`).
   - **Path Traversal / Local File Inclusion (LFI)** pada fitur Unduh Nota Transaksi (`/api/orders/invoice/download?file=...`).
   - **Race Condition (TOCTOU)** pada klaim kode voucher promo (`/wallet`).
   - **OS Command Injection** pada fitur Ping Server Gudang di Panel Admin (`/admin`).
2. **Switch Mode Instan (`VULNERABLE` vs `PATCHED`)**: Bandingkan langsung perilaku aplikasi saat rentan dan saat sudah diamankan.
3. **Live MariaDB & Shell Interceptor (Blue Team Monitor)**: Panel di bagian bawah layar yang menampilkan *query* SQL MariaDB yang dieksekusi secara *real-time*.
4. **Scoreboard CTF Otomatis & Manual + Perbandingan Source Code**: Mendeteksi eksploitasi secara otomatis maupun melalui input kode `FLAG{...}`.
5. **One-Click Reset Database**: Mengembalikan seluruh tabel MariaDB ke kondisi awal kapan saja.

---

## 🚀 Cara Menjalankan Project

> **Penting:** file `.env` **tidak ikut di repository** karena berisi secret. Setelah clone, salin template-nya dulu:
> ```bash
> cp .env.example .env
> ```
> Lalu sesuaikan nilainya bila perlu. Tanpa `.env`, container `app` tidak bisa membaca `JWT_SECRET` dan `SECRET_LAB_FLAG`.

### 1. Menjalankan dengan Docker (Direkomendasikan)
Cukup butuh Docker Desktop, tidak perlu install Node.js atau MariaDB di host:
```bash
cp .env.example .env
docker compose up -d --build
```
- Aplikasi: [http://127.0.0.1:3000](http://127.0.0.1:3000)
- MariaDB: `127.0.0.1:3306` (user `lab`, password `lab123`)
- Data database disimpan di volume `mariadb_data`
- Port sengaja di-bind ke `127.0.0.1` agar lab rentan ini tidak terbuka ke jaringan luar

Perintah harian:
```bash
docker compose logs -f app   # lihat log
docker compose down          # hentikan
docker compose down -v       # hentikan + hapus semua data lab
```

### 2. Menjalankan Manual (Node.js + MariaDB Lokal)
Pastikan service **MariaDB** atau **MySQL** sudah berjalan di port `3306` (bisa melalui **Laragon**, **XAMPP**, atau instalasi MariaDB lokal).

Sesuaikan konfigurasi kredensial MariaDB Anda di file `.env`:
```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=vulnmart_db
```

### 3. Instalasi & Menjalankan Server Node.js
Buka terminal di dalam folder `p1`, lalu jalankan:
```bash
npm install
npm run db:reset
npm start
```
*(Catatan: Saat `npm start` dijalankan pertama kali, server juga otomatis menginisialisasi `schema.sql` dan `seed.sql` jika tabel belum ada).*

### 4. Akses Aplikasi di Browser
- **Storefront VulnMart**: [http://127.0.0.1:3000](http://127.0.0.1:3000)
- **Scoreboard & Panel Lab**: [http://127.0.0.1:3000/lab/scoreboard](http://127.0.0.1:3000/lab/scoreboard)

---

## 🔑 Akun Pengujian Default
| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `alice@vulnmart.local` | `password123` |
| **Seller** | `bob@vulnmart.local` | `bobsecure` |
| **Admin (Target Bypass)** | `admin@vulnmart.local` | `superadmin2026` |
