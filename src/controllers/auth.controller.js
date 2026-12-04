const jwt = require('jsonwebtoken');
const db = require('../../config/mariadb');
const { getMode } = require('../../config/lab-config');
const { JWT_SECRET } = require('../middlewares/auth.middleware');

exports.renderLogin = (req, res) => {
  res.render('shop/login', {
    title: 'Login Pelanggan - VulnMart',
    error: req.query.error || null,
    msg: req.query.msg || null,
    executedSql: null
  });
};

exports.handleLogin = async (req, res) => {
  const { email = '', password = '' } = req.body;
  const mode = getMode();

  try {
    let rows = [];
    let executedSql = '';

    if (mode === 'vulnerable') {
      // ❌ VULNERABLE: Raw SQL concatenation (Rentan SQL Injection Auth Bypass)
      executedSql = `SELECT * FROM users WHERE email = '${email}' AND password_hash = MD5('${password}')`;
      const [result] = await db.rawQuery(executedSql, {
        method: 'POST',
        endpoint: '/login',
        payload: { email, password: '***' }
      });
      rows = result;
    } else {
      // ✅ PATCHED: Prepared Statement dengan Parameter Binding
      executedSql = 'SELECT * FROM users WHERE email = ? AND password_hash = MD5(?)';
      const [result] = await db.execute(executedSql, [email, password], {
        method: 'POST',
        endpoint: '/login',
        payload: { email, password: '***' }
      });
      rows = result;
    }

    if (!rows || rows.length === 0) {
      return res.status(401).render('shop/login', {
        title: 'Login Pelanggan - VulnMart',
        error: 'Email atau password salah!',
        msg: null,
        executedSql
      });
    }

    const user = rows[0];

    // Deteksi otomatis apabila peserta berhasil bypass login admin menggunakan SQL Injection
    if (user.role === 'admin' && password !== 'superadmin2026') {
      await db.markChallengeSolved('sqli-login');
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.cookie('vulnmart_token', token, { httpOnly: false });
    return res.redirect('/?msg=Login+berhasil+sebagai+' + encodeURIComponent(user.username));
  } catch (err) {
    // Di mode Vulnerable, tampilkan pesan error SQL MariaDB agar memudahkan Error-Based SQLi
    return res.status(500).render('shop/login', {
      title: 'Login Pelanggan - VulnMart',
      error: mode === 'vulnerable' ? `MariaDB Error: ${err.message}` : 'Terjadi kesalahan pada server.',
      msg: null,
      executedSql: err.sql || null
    });
  }
};

exports.handleLogout = (req, res) => {
  res.clearCookie('vulnmart_token');
  res.clearCookie('isAdmin');
  res.redirect('/login?msg=Anda+telah+keluar');
};

exports.renderProfile = async (req, res) => {
  res.render('shop/profile', {
    title: 'Profil Saya - VulnMart',
    msg: req.query.msg || null,
    error: req.query.error || null
  });
};

exports.updateProfile = async (req, res) => {
  const mode = getMode();
  const userId = req.user.id;

  try {
    if (mode === 'vulnerable') {
      // ❌ VULNERABLE: Mass Assignment — mengizinkan user menyisipkan field "role" atau "wallet_balance"
      const allowedDynamicKeys = Object.keys(req.body).filter((k) =>
        ['username', 'email', 'shipping_address', 'role', 'wallet_balance'].includes(k)
      );

      if (allowedDynamicKeys.length === 0) {
        return res.redirect('/profile?error=Tidak+ada+data+yang+diubah');
      }

      const setClause = allowedDynamicKeys.map((k) => `${k} = ?`).join(', ');
      const values = allowedDynamicKeys.map((k) => req.body[k]);
      values.push(userId);

      await db.execute(`UPDATE users SET ${setClause} WHERE id = ?`, values, {
        method: 'POST',
        endpoint: '/api/profile/update',
        payload: req.body
      });

      if (req.body.role === 'admin') {
        await db.markChallengeSolved('mass-assignment');
      }
    } else {
      // ✅ PATCHED: Whitelist ketat hanya username dan shipping_address
      const { username, shipping_address } = req.body;
      await db.execute(
        'UPDATE users SET username = ?, shipping_address = ? WHERE id = ?',
        [username, shipping_address, userId],
        {
          method: 'POST',
          endpoint: '/api/profile/update',
          payload: { username, shipping_address }
        }
      );
    }

    return res.redirect('/profile?msg=Profil+berhasil+diperbarui');
  } catch (err) {
    return res.redirect('/profile?error=' + encodeURIComponent(err.message));
  }
};
