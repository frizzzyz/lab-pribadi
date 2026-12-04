-- ============================================================================
-- VULNMART SECURITY LAB - INITIAL SEED DATA
-- ============================================================================

USE vulnmart_db;

-- 1. Seed Users (Password disimpan dalam MD5 untuk latihan cracking)
-- admin@vulnmart.local  -> password: superadmin2026 (MD5: 6c5690f56134a62583a27a824861731b)
-- alice@vulnmart.local  -> password: password123    (MD5: 482c811da5d5b4bc6d497ffa98491e38)
-- bob@vulnmart.local    -> password: bobsecure      (MD5: 25d55ad283aa400af464c76d713c07ad)
INSERT INTO users (id, username, email, password_hash, role, wallet_balance, shipping_address) VALUES
(1, 'admin', 'admin@vulnmart.local', MD5('superadmin2026'), 'admin', 99999999.00, 'Ruang Server Utama Lt. 99 - FLAG{sql1_auth_byp4ss_adm1n}'),
(2, 'alice', 'alice@vulnmart.local', MD5('password123'), 'customer', 250000.00, 'Jl. Melati No. 12, Bandung'),
(3, 'bob_seller', 'bob@vulnmart.local', MD5('bobsecure'), 'seller', 500000.00, 'Gudang Elektronik Blok B2, Surabaya');

-- 2. Seed Products (Termasuk 1 produk rahasia dengan is_published = 0 untuk target UNION SQLi)
INSERT INTO products (id, name, category, description, price, stock, is_published) VALUES
(1, 'Mechanical Keyboard CyberDeck K8', 'Aksesoris', 'Keyboard mekanikal RGB hot-swappable untuk hacker & programmer.', 650000.00, 25, 1),
(2, 'USB Rubber Ducky Pentest Edition', 'Keamanan', 'Alat uji otomatisasi keystroke injection untuk edukasi Red Team.', 750000.00, 12, 1),
(3, 'WiFi Adapter Dual-Band Monitor Mode', 'Jaringan', 'Mendukung packet injection dan monitor mode di Linux & Windows.', 220000.00, 40, 1),
(4, 'Hardware Security Key FIDO2', 'Keamanan', 'Kunci autentikasi dua faktor fisik anti-phishing.', 450000.00, 18, 1),
(5, 'Smartwatch Pro X900', 'Gadget', 'Jam tangan pintar dengan pemantau detak jantung dan NFC.', 1200000.00, 8, 1),
(6, '[PROTOTYPE RAHASIA] Zero-Day Exploit Archive', 'Internal', 'Arsip internal terlarang! Kode rahasia: FLAG{un1on_sql_inj3ction_m4ster}', 9999999.00, 1, 0);

-- 3. Seed Reviews
INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
(1, 2, 5, 'Keyboardnya sangat nyaman dipakai ngoding semalaman! Pengiriman cepat.'),
(2, 3, 5, 'Cocok untuk demonstrasi kesadaran keamanan siber di kantor.'),
(3, 2, 4, 'Langsung plug-and-play di Kali Linux.');

-- 4. Seed Orders (Pesanan #1 milik Admin menyimpan Flag untuk target IDOR)
INSERT INTO orders (id, user_id, total_amount, status, shipping_address, invoice_file, secret_note) VALUES
(1001, 1, 9999999.00, 'shipped', 'Brankas Internal Direksi VulnMart', 'INV-1001-ADMIN.txt', 'Catatan Rahasia Admin: FLAG{id0r_invo1ce_l34ked_data}'),
(1002, 2, 650000.00, 'paid', 'Jl. Melati No. 12, Bandung', 'INV-1002-ALICE.txt', 'Titip di pos satpam jika rumah kosong.');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1001, 6, 1, 9999999.00),
(1002, 1, 1, 650000.00);

-- 5. Seed Coupons (Target Race Condition & Promo)
INSERT INTO coupons (code, discount_amount, max_uses, current_uses) VALUES
('WELCOME50K', 50000.00, 1, 0),
('CYBERLAB100K', 100000.00, 3, 0);

-- 6. Seed Wallet Transactions
INSERT INTO wallet_transactions (sender_id, receiver_id, amount, note) VALUES
(1, 2, 250000.00, 'Bonus saldo pendaftaran pelanggan baru');

-- 7. Seed Lab Challenges (10 Tantangan OWASP Top 10 di dalam aplikasi)
INSERT INTO lab_challenges (slug, title, category, difficulty, points, flag_code, description, hint_1, hint_2, remediation_guide) VALUES
(
    'sqli-login',
    '1. SQL Injection: Bypass Login Admin',
    'A03: Injection',
    'Easy',
    100,
    'FLAG{sql1_auth_byp4ss_adm1n}',
    'Masuk ke akun Administrator (admin@vulnmart.local) tanpa mengetahui kata sandi aslinya.',
    'Perhatikan bagaimana form login menggabungkan input email secara langsung ke dalam query SQL.',
    'Gunakan payload klasik: admin@vulnmart.local'' OR 1=1-- - pada kolom Email.',
    'Gunakan Prepared Statements / Parameterized Queries (?) pada mysql2 agar input pengguna tidak dieksekusi sebagai perintah SQL.'
),
(
    'sqli-union',
    '2. UNION SQL Injection: Produk Rahasia',
    'A03: Injection',
    'Medium',
    200,
    'FLAG{un1on_sql_inj3ction_m4ster}',
    'Terdapat produk prototipe rahasia yang disembunyikan dari katalog (is_published = 0). Temukan produk tersebut melalui kolom pencarian!',
    'Coba masukkan tanda kutip tunggal (\') pada kolom pencarian produk dan amati pesan error atau query di SQL Monitor.',
    'Gunakan payload: '' OR is_published=0-- - atau '' UNION SELECT id, name, category, description, price, stock, is_published, image_url, created_at FROM products WHERE is_published=0-- -',
    'Jangan pernah menggabungkan string pencarian secara langsung. Gunakan parameter binding: WHERE (name LIKE ? OR description LIKE ?).'
),
(
    'xss-stored',
    '3. Stored XSS pada Ulasan Produk',
    'A03: Cross-Site Scripting',
    'Easy',
    100,
    'FLAG{st0red_xss_r3view_pwned}',
    'Sisipkan kode JavaScript berbahaya pada kolom ulasan produk yang akan dieksekusi setiap kali pengunjung melihat halaman produk tersebut.',
    'Halaman detail produk merender ulasan pelanggan menggunakan tag EJS unescaped <%- comment %>.',
    'Kirim ulasan berisi tag <script>alert(1)</script> atau <img src=x onerror=alert(document.cookie)> pada salah satu produk.',
    'Gunakan output encoding (<%= comment %> di EJS) dan terapkan header Content-Security-Policy (CSP).'
),
(
    'idor-invoice',
    '4. Broken Access Control (IDOR): Intip Pesanan Admin',
    'A01: Broken Access Control',
    'Easy',
    100,
    'FLAG{id0r_invo1ce_l34ked_data}',
    'Akses halaman rincian pesanan milik Administrator dan temukan catatan rahasia di dalamnya.',
    'Coba lihat URL saat Anda membuka detail pesanan milik Alice (misalnya /orders/1002).',
    'Ubah ID pesanan di URL menjadi /orders/1001 untuk melihat pesanan pertama milik Admin.',
    'Selalu periksa kepemilikan objek di database: SELECT * FROM orders WHERE id = ? AND user_id = ?.'
),
(
    'mass-assignment',
    '5. Mass Assignment: Escalate ke Role Admin',
    'A01: Broken Access Control',
    'Medium',
    200,
    'FLAG{m4ss_ass1gnment_pr1v_esc}',
    'Naikkan hak akses akun pelanggan biasa (misalnya Alice) menjadi "admin" melalui fitur Edit Profil.',
    'Endpoint POST /api/profile/update menerima seluruh properti JSON/form yang dikirim dan langsung memasukkannya ke query UPDATE.',
    'Tambahkan parameter role=admin saat mengirim request update profil (bisa melalui DevTools / Burp Suite / cURL).',
    'Whitelist secara eksplisit kolom yang boleh diubah oleh pengguna (hanya username dan shipping_address).'
),
(
    'price-tampering',
    '6. Business Logic Flaw: Belanja Harga Rp 1',
    'A04: Insecure Design',
    'Medium',
    150,
    'FLAG{pr1ce_t4mpering_hack3r}',
    'Beli produk apa saja di VulnMart dengan membayar jauh di bawah harga seharusnya (atau harga Rp 1).',
    'Perhatikan form pembelian di halaman detail produk—apakah harga barang dikirim dari sisi client (hidden input)?',
    'Inspect Element pada tombol Beli Sekarang, ubah nilai input hidden name="price" menjadi 1 sebelum menekan tombol Checkout.',
    'Jangan pernah mempercayai harga dari sisi client. Ambil harga resmi produk langsung dari tabel products di MariaDB saat memproses transaksi.'
),
(
    'wallet-negative',
    '7. Logic Flaw & CSRF: Pencurian Saldo Dompet (Negative Transfer)',
    'A04: Insecure Design',
    'Medium',
    150,
    'FLAG{n3gative_tr4nsfer_he1st}',
    'Kuras saldo pengguna lain di fitur VulnPay Transfer dengan memanfaatkan celah validasi nominal transfer.',
    'Apa yang terjadi jika Anda mentransfer uang dengan nominal negatif (misalnya -500000) ke akun pengguna lain?',
    'Pada menu Dompet Digital, transfer ke "admin" dengan jumlah -500000. Rumus saldo pengirim (saldo - (-500000)) justru akan menambah saldo Anda!',
    'Validasi bahwa nominal transfer wajib bilangan positif (amount > 0) dan gunakan CSRF Token.'
),
(
    'lfi-traversal',
    '8. Path Traversal / LFI: Baca File .env Server',
    'A05: Security Misconfiguration',
    'Medium',
    200,
    'FLAG{p4th_tr4v3rsal_lfi_env_le4ked}',
    'Eksploitasi fitur unduh file invoice untuk membaca isi file konfigurasi rahasia (.env) milik server.',
    'Perhatikan parameter ?file= pada link Download Invoice (/api/orders/invoice/download?file=INV-1002-ALICE.txt).',
    'Akses /api/orders/invoice/download?file=../../../.env untuk membaca file .env di root folder aplikasi.',
    'Sanitasi nama file menggunakan path.basename(filename) dan pastikan path hasil resolusi tetap berada di dalam direktori uploads/invoices.'
),
(
    'race-condition',
    '9. Race Condition: Gandakan Kupon Voucher',
    'A04: Insecure Design',
    'Hard',
    300,
    'FLAG{r4ce_c0ndition_v0ucher_king}',
    'Kupon WELCOME50K memiliki batas maksimal pemakaian 1 kali (max_uses = 1). Klaim kupon tersebut lebih dari 1 kali!',
    'Terdapat jeda waktu (delay) antara pengecekan kuota kupon (SELECT) dan pembaruan jumlah pemakaian (UPDATE) tanpa database row-locking.',
    'Kirim beberapa request POST /api/wallet/redeem dengan kode WELCOME50K secara bersamaan (paralel) menggunakan script fetch() di Console browser.',
    'Gunakan transaksi database dengan SELECT ... FOR UPDATE atau atomic update: UPDATE coupons SET current_uses = current_uses + 1 WHERE code = ? AND current_uses < max_uses.'
),
(
    'cmd-injection',
    '10. OS Command Injection: Eksekusi Perintah di Panel Admin',
    'A03: Injection',
    'Hard',
    300,
    'FLAG{os_c0mmand_1njection_r00t}',
    'Eksploitasi fitur Network Diagnostic (Ping Gudang) di halaman Admin untuk menjalankan perintah sistem operasi.',
    'Masuk ke halaman /admin, lalu temukan tool "Ping Server Gudang". Input host digabungkan langsung ke child_process.exec().',
    'Masukkan payload: 127.0.0.1 & whoami atau 127.0.0.1 && echo PWNED pada kolom IP/Host.',
    'Hindari child_process.exec() dengan input user. Gunakan execFile() dan validasi input menggunakan whitelist IP/domain ketat.'
);
