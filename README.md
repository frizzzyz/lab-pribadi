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

### 1. Persiapan Database MariaDB
Pastikan service **MariaDB** atau **MySQL** sudah berjalan di port `3306` (bisa melalui **Laragon**, **XAMPP**, instalasi MariaDB lokal, atau menggunakan `docker-compose up -d`).

Sesuaikan konfigurasi kredensial MariaDB Anda di file `.env`:
```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=vulnmart_db
```

### 2. Instalasi & Menjalankan Server Node.js
Buka terminal di dalam folder `p1`, lalu jalankan:
```bash
npm install
npm run db:reset
npm start
```
*(Catatan: Saat `npm start` dijalankan pertama kali, server juga otomatis menginisialisasi `schema.sql` dan `seed.sql` jika tabel belum ada).*

### 3. Akses Aplikasi di Browser
- **Storefront VulnMart**: [http://127.0.0.1:3000](http://127.0.0.1:3000)
- **Scoreboard & Panel Lab**: [http://127.0.0.1:3000/lab/scoreboard](http://127.0.0.1:3000/lab/scoreboard)

---

## 🔑 Akun Pengujian Default
| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `alice@vulnmart.local` | `password123` |
| **Seller** | `bob@vulnmart.local` | `bobsecure` |
| **Admin (Target Bypass)** | `admin@vulnmart.local` | `superadmin2026` |
