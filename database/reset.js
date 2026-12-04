require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function resetDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    multipleStatements: true
  });

  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const seedPath = path.join(__dirname, 'seed.sql');

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    console.log('[DB Reset] Menjalankan schema.sql pada MariaDB...');
    await connection.query(schemaSql);

    console.log('[DB Reset] Menjalankan seed.sql pada MariaDB...');
    await connection.query(seedSql);

    console.log('[DB Reset] Database MariaDB vulnmart_db berhasil di-reset ke kondisi awal!');
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  resetDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[DB Reset Error]: Pastikan service MariaDB sedang berjalan!', err.message);
      process.exit(1);
    });
}

module.exports = { resetDatabase };
