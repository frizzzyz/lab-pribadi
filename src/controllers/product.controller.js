const db = require('../../config/mariadb');
const { getMode } = require('../../config/lab-config');

exports.renderHome = async (req, res) => {
  const q = req.query.q || '';
  const mode = getMode();

  try {
    let products = [];
    if (q) {
      if (mode === 'vulnerable') {
        // ❌ VULNERABLE: Raw SQL Concatenation (Rentan UNION SQL Injection & Boolean SQLi)
        const sql = `SELECT id, name, category, description, price, stock, is_published, image_url, created_at FROM products WHERE is_published = 1 AND (name LIKE '%${q}%' OR category LIKE '%${q}%')`;
        const [rows] = await db.rawQuery(sql, {
          method: 'GET',
          endpoint: '/?q=' + q,
          payload: { q }
        });
        products = rows;

        // Deteksi otomatis apabila produk rahasia (is_published = 0 / ID 6) berhasil ditampilkan
        if (products.some((p) => Number(p.is_published) === 0 || String(p.description).includes('FLAG{'))) {
          await db.markChallengeSolved('sqli-union');
        }
      } else {
        // ✅ PATCHED: Prepared Statements
        const sql =
          'SELECT id, name, category, description, price, stock, is_published, image_url, created_at FROM products WHERE is_published = 1 AND (name LIKE ? OR category LIKE ?)';
        const [rows] = await db.execute(sql, [`%${q}%`, `%${q}%`], {
          method: 'GET',
          endpoint: '/?q=' + q,
          payload: { q }
        });
        products = rows;
      }
    } else {
      const [rows] = await db.execute(
        'SELECT id, name, category, description, price, stock, is_published, image_url, created_at FROM products WHERE is_published = 1 ORDER BY id ASC',
        [],
        { method: 'GET', endpoint: '/' }
      );
      products = rows;
    }

    return res.render('shop/home', {
      title: 'VulnMart - Toko Elektronik & Keamanan Siber',
      products,
      searchQuery: q,
      sqlError: null,
      msg: req.query.msg || null
    });
  } catch (err) {
    return res.render('shop/home', {
      title: 'VulnMart - Toko Elektronik & Keamanan Siber',
      products: [],
      searchQuery: q,
      sqlError: mode === 'vulnerable' ? `MariaDB Query Error: ${err.message}` : 'Pencarian gagal diproses.',
      msg: null
    });
  }
};

exports.renderProductDetail = async (req, res) => {
  const productId = req.params.id;

  try {
    const [products] = await db.execute('SELECT * FROM products WHERE id = ?', [productId], {
      method: 'GET',
      endpoint: `/product/${productId}`
    });

    if (!products || products.length === 0) {
      return res.status(404).render('shop/error', {
        title: 'Produk Tidak Ditemukan',
        message: 'Produk yang Anda cari tidak tersedia di katalog.'
      });
    }

    const [reviews] = await db.execute(
      `SELECT r.*, u.username, u.role
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ?
       ORDER BY r.id DESC`,
      [productId]
    );

    return res.render('shop/product-detail', {
      title: `${products[0].name} - VulnMart`,
      product: products[0],
      reviews,
      msg: req.query.msg || null,
      error: req.query.error || null
    });
  } catch (err) {
    return res.status(500).render('shop/error', {
      title: 'Database Error',
      message: err.message
    });
  }
};

exports.addReview = async (req, res) => {
  const productId = req.params.id;
  const { rating = 5, comment = '' } = req.body;
  const mode = getMode();

  try {
    let finalComment = comment;
    if (mode === 'patched') {
      // ✅ PATCHED: Sanitasi tag HTML berbahaya sebelum disimpan
      finalComment = comment.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    } else {
      // Deteksi otomatis apabila peserta mengirim payload XSS
      if (/<script|onerror=|onload=|javascript:/i.test(comment)) {
        await db.markChallengeSolved('xss-stored');
      }
    }

    await db.execute(
      'INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [productId, req.user.id, Number(rating) || 5, finalComment],
      {
        method: 'POST',
        endpoint: `/api/products/${productId}/reviews`,
        payload: { rating, comment }
      }
    );

    return res.redirect(`/product/${productId}?msg=Ulasan+berhasil+ditambahkan`);
  } catch (err) {
    return res.redirect(`/product/${productId}?error=` + encodeURIComponent(err.message));
  }
};
