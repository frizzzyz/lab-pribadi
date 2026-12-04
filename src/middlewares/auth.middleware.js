const jwt = require('jsonwebtoken');
const db = require('../../config/mariadb');
const { getMode, labState } = require('../../config/lab-config');

const JWT_SECRET = process.env.JWT_SECRET || 'secret123';

async function attachUserMiddleware(req, res, next) {
  res.locals.labMode = getMode();
  res.locals.recentLogs = labState.recentLogs.slice(0, 8);
  res.locals.user = null;
  req.user = null;

  const token = req.cookies ? req.cookies.vulnmart_token : null;
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Ambil data terbaru dari MariaDB (saldo & role terkini)
    try {
      const [rows] = await db.pool.execute(
        'SELECT id, username, email, role, wallet_balance, shipping_address, avatar_path FROM users WHERE id = ?',
        [decoded.id]
      );
      if (rows && rows.length > 0) {
        req.user = rows[0];
        res.locals.user = rows[0];
      } else {
        req.user = decoded;
        res.locals.user = decoded;
      }
    } catch (_) {
      req.user = decoded;
      res.locals.user = decoded;
    }
  } catch (_) {
    res.clearCookie('vulnmart_token');
  }

  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect('/login?msg=Silakan+login+terlebih+dahulu');
  }
  next();
}

function requireAdmin(req, res, next) {
  const mode = getMode();

  // Di Mode Vulnerable: bisa di-bypass jika cookie role=admin diset manual ATAU user.role === 'admin'
  if (mode === 'vulnerable') {
    if ((req.user && req.user.role === 'admin') || (req.cookies && req.cookies.isAdmin === 'true')) {
      return next();
    }
  } else {
    // Mode Patched: Wajib autentikasi JWT valid dan role di database adalah 'admin'
    if (req.user && req.user.role === 'admin') {
      return next();
    }
  }

  return res.status(403).render('shop/error', {
    title: '403 Akses Ditolak',
    message: 'Halaman ini hanya dapat diakses oleh Administrator VulnMart.'
  });
}

module.exports = {
  JWT_SECRET,
  attachUserMiddleware,
  requireAuth,
  requireAdmin
};
