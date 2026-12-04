const path = require('path');
const fs = require('fs');
const db = require('../../config/mariadb');
const { getMode } = require('../../config/lab-config');

exports.createOrder = async (req, res) => {
  const { product_id, quantity = 1, price } = req.body;
  const mode = getMode();
  const userId = req.user.id;

  try {
    const [products] = await db.execute('SELECT * FROM products WHERE id = ?', [product_id]);
    if (!products || products.length === 0) {
      return res.redirect('/?msg=Produk+tidak+ditemukan');
    }
    const product = products[0];

    let unitPrice = Number(product.price);
    let qty = Number(quantity) || 1;

    if (mode === 'vulnerable') {
      // ❌ VULNERABLE: Mempercayai parameter `price` dari hidden input HTML client (Price Tampering)
      if (price !== undefined && !Number.isNaN(Number(price))) {
        unitPrice = Number(price);
      }
      if (unitPrice < Number(product.price) && unitPrice >= 0) {
        await db.markChallengeSolved('price-tampering');
      }
    } else {
      // ✅ PATCHED: Hanya gunakan harga dari database MariaDB & pastikan qty minimal 1
      qty = Math.max(1, Math.floor(qty));
      unitPrice = Number(product.price);
    }

    const totalAmount = unitPrice * qty;

    if (Number(req.user.wallet_balance) < totalAmount) {
      return res.redirect(`/product/${product_id}?error=Saldo+VulnPay+Anda+tidak+mencukupi`);
    }

    // Potong saldo pengguna
    await db.execute('UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?', [totalAmount, userId], {
      method: 'POST',
      endpoint: '/api/orders/checkout',
      payload: { product_id, quantity: qty, client_price: price, final_total: totalAmount }
    });

    // Buat invoice & order
    const invoiceName = `INV-USER-${userId}-${Date.now()}.txt`;
    const [orderRes] = await db.execute(
      'INSERT INTO orders (user_id, total_amount, status, shipping_address, invoice_file, secret_note) VALUES (?, ?, "paid", ?, ?, ?)',
      [userId, totalAmount, req.user.shipping_address, invoiceName, 'Pesanan reguler VulnMart']
    );

    const newOrderId = orderRes.insertId;
    await db.execute(
      'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
      [newOrderId, product.id, qty, unitPrice]
    );

    // Tulis file invoice fisik ke folder public/uploads/invoices
    const invoiceDir = path.join(__dirname, '../../public/uploads/invoices');
    if (!fs.existsSync(invoiceDir)) {
      fs.mkdirSync(invoiceDir, { recursive: true });
    }
    const invoiceContent = [
      '=========================================================',
      `             VULNMART OFFICIAL INVOICE #${newOrderId}`,
      '=========================================================',
      `Pelanggan : ${req.user.username} (${req.user.email})`,
      `Alamat    : ${req.user.shipping_address}`,
      `Item      : ${product.name} (x${qty})`,
      `Harga/pcs : Rp ${unitPrice.toLocaleString('id-ID')}`,
      `Total     : Rp ${totalAmount.toLocaleString('id-ID')}`,
      '========================================================='
    ].join('\n');
    fs.writeFileSync(path.join(invoiceDir, invoiceName), invoiceContent, 'utf8');

    return res.redirect(`/orders/${newOrderId}?msg=Pembelian+berhasil!`);
  } catch (err) {
    return res.redirect(`/product/${product_id}?error=` + encodeURIComponent(err.message));
  }
};

exports.listMyOrders = async (req, res) => {
  const [orders] = await db.execute(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC',
    [req.user.id],
    { method: 'GET', endpoint: '/orders' }
  );

  res.render('shop/orders', {
    title: 'Riwayat Pesanan Saya - VulnMart',
    orders
  });
};

exports.viewOrderDetail = async (req, res) => {
  const orderId = req.params.id;
  const mode = getMode();

  try {
    let orders = [];
    if (mode === 'vulnerable') {
      // ❌ VULNERABLE: Broken Access Control (IDOR) — tidak memeriksa apakah order milik req.user.id
      const [rows] = await db.execute(
        `SELECT o.*, u.username, u.email
         FROM orders o
         JOIN users u ON o.user_id = u.id
         WHERE o.id = ?`,
        [orderId],
        { method: 'GET', endpoint: `/orders/${orderId}`, payload: { orderId } }
      );
      orders = rows;

      // Deteksi otomatis apabila user biasa berhasil mengakses pesanan #1001 milik Admin
      if (orders.length > 0 && Number(orders[0].user_id) !== Number(req.user.id)) {
        await db.markChallengeSolved('idor-invoice');
      }
    } else {
      // ✅ PATCHED: Wajib milik user yang sedang login (atau Admin)
      const [rows] = await db.execute(
        `SELECT o.*, u.username, u.email
         FROM orders o
         JOIN users u ON o.user_id = u.id
         WHERE o.id = ? AND (o.user_id = ? OR ? = 'admin')`,
        [orderId, req.user.id, req.user.role],
        { method: 'GET', endpoint: `/orders/${orderId}`, payload: { orderId } }
      );
      orders = rows;
    }

    if (!orders || orders.length === 0) {
      return res.status(404).render('shop/error', {
        title: 'Pesanan Tidak Ditemukan / Akses Ditolak',
        message: 'Pesanan tidak ditemukan atau Anda tidak memiliki hak akses untuk melihat invoice ini.'
      });
    }

    const [items] = await db.execute(
      `SELECT oi.*, p.name AS product_name
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );

    return res.render('shop/order-detail', {
      title: `Detail Invoice #${orderId} - VulnMart`,
      order: orders[0],
      items,
      msg: req.query.msg || null
    });
  } catch (err) {
    return res.status(500).render('shop/error', {
      title: 'Error',
      message: err.message
    });
  }
};

exports.downloadInvoice = async (req, res) => {
  const fileParam = req.query.file || '';
  const mode = getMode();
  const baseDir = path.join(__dirname, '../../public/uploads/invoices');

  try {
    let targetPath = '';

    if (mode === 'vulnerable') {
      // ❌ VULNERABLE: Path Traversal / Local File Inclusion (LFI)
      targetPath = path.join(baseDir, fileParam);

      if (fileParam.includes('..') || fileParam.includes('.env')) {
        await db.markChallengeSolved('lfi-traversal');
      }
    } else {
      // ✅ PATCHED: Sanitasi nama file dengan path.basename()
      const safeName = path.basename(fileParam);
      targetPath = path.join(baseDir, safeName);
    }

    if (!fs.existsSync(targetPath)) {
      return res.status(404).type('text/plain').send(`File tidak ditemukan: ${fileParam}`);
    }

    const content = fs.readFileSync(targetPath, 'utf8');
    res.type('text/plain').send(content);
  } catch (err) {
    res.status(500).type('text/plain').send('Gagal membaca file: ' + err.message);
  }
};
