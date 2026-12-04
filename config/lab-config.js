// ============================================================================
// LAB CONFIGURATION & CODE COMPARISON SNIPPETS
// Mengatur Mode Keamanan (Vulnerable vs Patched) & Contoh Perbandingan Kode
// ============================================================================

const labState = {
  mode: 'vulnerable', // 'vulnerable' | 'patched'
  recentLogs: []      // Ring-buffer in-memory agar Live SQL Monitor tetap responsif
};

const sourceSnippets = {
  'sqli-login': {
    title: 'SQL Injection (Authentication Bypass)',
    vulnerable: `// ❌ VULNERABLE: String Concatenation langsung ke query MariaDB
const sql = \`SELECT * FROM users WHERE email = '\${email}' AND password_hash = MD5('\${password}')\`;
const [rows] = await db.rawQuery(sql);`,
    patched: `// ✅ PATCHED: Prepared Statements (Parameterized Query)
const sql = 'SELECT * FROM users WHERE email = ? AND password_hash = MD5(?)';
const [rows] = await db.execute(sql, [email, password]);`
  },
  'sqli-union': {
    title: 'UNION SQL Injection pada Pencarian Produk',
    vulnerable: `// ❌ VULNERABLE: Input ?q= digabung langsung tanpa sanitasi
const sql = \`SELECT * FROM products WHERE is_published = 1 AND (name LIKE '%\${q}%' OR category LIKE '%\${q}%')\`;
const [products] = await db.rawQuery(sql);`,
    patched: `// ✅ PATCHED: Parameter Binding menggunakan tanda tanya (?)
const sql = 'SELECT * FROM products WHERE is_published = 1 AND (name LIKE ? OR category LIKE ?)';
const [products] = await db.execute(sql, [\`%\${q}%\`, \`%\${q}%\`]);`
  },
  'xss-stored': {
    title: 'Stored Cross-Site Scripting (XSS) pada Ulasan Produk',
    vulnerable: `<!-- ❌ VULNERABLE (EJS View): Render HTML mentah tanpa encoding -->
<div class="review-comment">
  <%- review.comment %>
</div>`,
    patched: `<!-- ✅ PATCHED (EJS View): Auto-escape HTML entities -->
<div class="review-comment">
  <%= review.comment %>
</div>`
  },
  'idor-invoice': {
    title: 'Broken Access Control (IDOR) pada Detail Pesanan',
    vulnerable: `// ❌ VULNERABLE: Tidak memeriksa apakah pesanan milik user yang sedang login
const [orders] = await db.execute('SELECT * FROM orders WHERE id = ?', [req.params.id]);`,
    patched: `// ✅ PATCHED: Validasi kepemilikan (user_id) atau role admin
const [orders] = await db.execute(
  'SELECT * FROM orders WHERE id = ? AND (user_id = ? OR ? = "admin")',
  [req.params.id, req.user.id, req.user.role]
);`
  },
  'mass-assignment': {
    title: 'Mass Assignment (Privilege Escalation)',
    vulnerable: `// ❌ VULNERABLE: Memasukkan seluruh properti req.body ke UPDATE query
const fields = Object.keys(req.body).map(k => \`\${k} = ?\`).join(', ');
const values = [...Object.values(req.body), req.user.id];
await db.execute(\`UPDATE users SET \${fields} WHERE id = ?\`, values);`,
    patched: `// ✅ PATCHED: Whitelist hanya kolom yang diizinkan diubah user
const { username, shipping_address } = req.body;
await db.execute(
  'UPDATE users SET username = ?, shipping_address = ? WHERE id = ?',
  [username, shipping_address, req.user.id]
);`
  },
  'price-tampering': {
    title: 'Business Logic Flaw (Manipulasi Harga Checkout)',
    vulnerable: `// ❌ VULNERABLE: Mempercayai harga (unit_price) yang dikirim dari form HTML client
const total = Number(req.body.price) * Number(req.body.quantity);
await db.execute('INSERT INTO orders (user_id, total_amount, ...) VALUES (?, ?, ...)', [userId, total]);`,
    patched: `// ✅ PATCHED: Ambil harga asli dari tabel products di MariaDB
const [[product]] = await db.execute('SELECT price FROM products WHERE id = ?', [productId]);
const qty = Math.max(1, parseInt(req.body.quantity, 10));
const total = Number(product.price) * qty;`
  },
  'lfi-traversal': {
    title: 'Path Traversal / Local File Inclusion (LFI)',
    vulnerable: `// ❌ VULNERABLE: Menggabungkan input ?file= langsung ke path sistem file
const filePath = path.join(__dirname, '../../public/uploads/invoices', req.query.file);
res.sendFile(filePath);`,
    patched: `// ✅ PATCHED: Gunakan path.basename() untuk membuang karakter ../
const safeFile = path.basename(req.query.file);
const filePath = path.join(__dirname, '../../public/uploads/invoices', safeFile);
res.sendFile(filePath);`
  },
  'cmd-injection': {
    title: 'OS Command Injection pada Fitur Ping Gudang',
    vulnerable: `// ❌ VULNERABLE: Eksekusi shell langsung dengan child_process.exec()
exec(\`ping -n 2 \${req.body.host}\`, (err, stdout, stderr) => {
  res.json({ output: stdout || stderr });
});`,
    patched: `// ✅ PATCHED: Validasi format IP/Hostname + gunakan execFile tanpa shell
if (!/^[a-zA-Z0-9.-]+$/.test(req.body.host)) return res.status(400).json({ error: 'Host tidak valid' });
execFile('ping', ['-n', '2', req.body.host], (err, stdout) => {
  res.json({ output: stdout });
});`
  }
};

function getMode() {
  return labState.mode;
}

function setMode(newMode) {
  if (newMode === 'vulnerable' || newMode === 'patched') {
    labState.mode = newMode;
  }
  return labState.mode;
}

function pushAuditLog(entry) {
  const item = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    timestamp: new Date().toLocaleTimeString('id-ID'),
    mode: labState.mode,
    ...entry
  };
  labState.recentLogs.unshift(item);
  if (labState.recentLogs.length > 40) {
    labState.recentLogs.pop();
  }
  return item;
}

module.exports = {
  labState,
  sourceSnippets,
  getMode,
  setMode,
  pushAuditLog
};
