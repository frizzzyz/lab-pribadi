// ============================================================================
// MARIADB CONNECTION POOL & SQL INTERCEPTOR (BLUE TEAM LOGGER)
// ============================================================================
require('dotenv').config();
const mysql = require('mysql2/promise');
const { pushAuditLog, getMode } = require('./lab-config');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'vulnmart_db',
  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: false
});

/**
 * Eksekusi Raw SQL Query (Digunakan pada mode Vulnerable untuk mendemonstrasikan SQL Injection)
 */
async function rawQuery(sql, meta = {}) {
  pushAuditLog({
    method: meta.method || 'SQL-RAW',
    endpoint: meta.endpoint || 'MariaDB Raw Query',
    payload: meta.payload || '',
    sql
  });

  try {
    const [rows, fields] = await pool.query(sql);
    await saveLogToDb(meta.method || 'SQL-RAW', meta.endpoint || '-', meta.payload || '', sql);
    return [rows, fields];
  } catch (err) {
    pushAuditLog({
      method: 'SQL-ERROR',
      endpoint: meta.endpoint || 'MariaDB Error',
      payload: err.message,
      sql
    });
    throw err;
  }
}

/**
 * Eksekusi Prepared Statement (Digunakan pada mode Patched / Query Aman)
 */
async function execute(sql, params = [], meta = {}) {
  const formattedPreview = `${sql}  -- Params: ${JSON.stringify(params)}`;
  pushAuditLog({
    method: meta.method || 'SQL-PREP',
    endpoint: meta.endpoint || 'MariaDB Prepared Statement',
    payload: meta.payload || '',
    sql: formattedPreview
  });

  const [rows, fields] = await pool.execute(sql, params);
  await saveLogToDb(meta.method || 'SQL-PREP', meta.endpoint || '-', meta.payload || '', formattedPreview);
  return [rows, fields];
}

async function saveLogToDb(method, endpoint, payload, executedSql) {
  try {
    // Hindari infinite loop pencatatan log untuk tabel lab_audit_logs sendiri
    if (executedSql.includes('lab_audit_logs')) return;
    await pool.execute(
      'INSERT INTO lab_audit_logs (method, endpoint, request_payload, executed_sql, security_mode) VALUES (?, ?, ?, ?, ?)',
      [
        String(method).slice(0, 10),
        String(endpoint).slice(0, 255),
        typeof payload === 'string' ? payload : JSON.stringify(payload),
        executedSql,
        getMode()
      ]
    );
  } catch (_) {
    // Abaikan jika database belum diinisialisasi
  }
}

/**
 * Tandai challenge selesai secara otomatis ketika sistem mendeteksi eksploitasi berhasil
 */
async function markChallengeSolved(slug) {
  try {
    await pool.execute(
      'UPDATE lab_challenges SET is_solved = 1, solved_at = COALESCE(solved_at, NOW()) WHERE slug = ?',
      [slug]
    );
  } catch (_) {
    // Abaikan jika tabel belum siap
  }
}

module.exports = {
  pool,
  rawQuery,
  execute,
  markChallengeSolved
};
