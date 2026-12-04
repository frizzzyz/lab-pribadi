const db = require('../../config/mariadb');
const { getMode } = require('../../config/lab-config');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

exports.renderWallet = async (req, res) => {
  const [txs] = await db.execute(
    `SELECT wt.*, s.username AS sender_name, r.username AS receiver_name
     FROM wallet_transactions wt
     JOIN users s ON wt.sender_id = s.id
     JOIN users r ON wt.receiver_id = r.id
     WHERE wt.sender_id = ? OR wt.receiver_id = ?
     ORDER BY wt.id DESC LIMIT 15`,
    [req.user.id, req.user.id]
  );

  const [coupons] = await db.execute('SELECT * FROM coupons ORDER BY id ASC');

  res.render('shop/wallet', {
    title: 'Dompet Digital VulnPay - VulnMart',
    transactions: txs,
    coupons,
    msg: req.query.msg || null,
    error: req.query.error || null
  });
};

exports.transferBalance = async (req, res) => {
  const { to_username, amount, note = '' } = req.body;
  const mode = getMode();
  const numericAmount = Number(amount);

  try {
    const [receivers] = await db.execute('SELECT * FROM users WHERE username = ?', [to_username]);
    if (!receivers || receivers.length === 0) {
      return res.redirect('/wallet?error=Username+tujuan+tidak+ditemukan');
    }
    const receiver = receivers[0];

    if (mode === 'patched') {
      // ✅ PATCHED: Validasi nominal wajib positif dan saldo mencukupi
      if (Number.isNaN(numericAmount) || numericAmount <= 0) {
        return res.redirect('/wallet?error=Nominal+transfer+harus+lebih+besar+dari+Rp+0');
      }
      if (Number(req.user.wallet_balance) < numericAmount) {
        return res.redirect('/wallet?error=Saldo+tidak+mencukupi');
      }
    } else {
      // ❌ VULNERABLE: Tidak memvalidasi nilai negatif (Negative Transfer Logic Flaw)
      // Jika user mengirim -500000:
      // Saldo pengirim = saldo - (-500000) -> Bertambah Rp 500.000!
      if (numericAmount < 0) {
        await db.markChallengeSolved('wallet-negative');
      }
    }

    await db.execute(
      'UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?',
      [numericAmount, req.user.id],
      {
        method: 'POST',
        endpoint: '/api/wallet/transfer',
        payload: { to_username, amount: numericAmount, note }
      }
    );

    await db.execute('UPDATE users SET wallet_balance = wallet_balance + ? WHERE id = ?', [
      numericAmount,
      receiver.id
    ]);

    await db.execute(
      'INSERT INTO wallet_transactions (sender_id, receiver_id, amount, note) VALUES (?, ?, ?, ?)',
      [req.user.id, receiver.id, numericAmount, note]
    );

    return res.redirect('/wallet?msg=Transfer+berhasil+diproses');
  } catch (err) {
    return res.redirect('/wallet?error=' + encodeURIComponent(err.message));
  }
};

exports.redeemCoupon = async (req, res) => {
  const { coupon_code = '' } = req.body;
  const mode = getMode();
  const isJson = req.headers.accept && req.headers.accept.includes('application/json');

  try {
    if (mode === 'vulnerable') {
      // ❌ VULNERABLE: Race Condition (TOCTOU — Time-of-Check to Time-of-Use)
      // 1. Cek kuota kupon dengan SELECT biasa tanpa Row Locking
      const [coupons] = await db.execute('SELECT * FROM coupons WHERE code = ?', [coupon_code], {
        method: 'POST',
        endpoint: '/api/wallet/redeem',
        payload: { coupon_code }
      });

      if (!coupons || coupons.length === 0) {
        return isJson
          ? res.status(404).json({ ok: false, message: 'Kode kupon tidak ditemukan' })
          : res.redirect('/wallet?error=Kode+kupon+tidak+ditemukan');
      }

      const coupon = coupons[0];
      if (coupon.current_uses >= coupon.max_uses) {
        return isJson
          ? res.status(400).json({ ok: false, message: 'Kuota kupon sudah habis!' })
          : res.redirect('/wallet?error=Kuota+kupon+sudah+habis!');
      }

      // Simulasi jeda pemrosesan verifikasi (250ms) yang membuka jendela Race Condition
      await sleep(250);

      await db.execute('UPDATE coupons SET current_uses = current_uses + 1 WHERE id = ?', [coupon.id]);
      await db.execute('UPDATE users SET wallet_balance = wallet_balance + ? WHERE id = ?', [
        coupon.discount_amount,
        req.user.id
      ]);

      // Cek apakah kupon berhasil diklaim melebihi max_uses akibat Race Condition
      const [[updatedCoupon]] = await db.execute('SELECT * FROM coupons WHERE id = ?', [coupon.id]);
      if (updatedCoupon && updatedCoupon.current_uses > updatedCoupon.max_uses) {
        await db.markChallengeSolved('race-condition');
      }

      return isJson
        ? res.json({
            ok: true,
            message: `Berhasil klaim kupon ${coupon.code} (+Rp ${Number(coupon.discount_amount).toLocaleString('id-ID')})`,
            current_uses: updatedCoupon.current_uses,
            max_uses: updatedCoupon.max_uses
          })
        : res.redirect('/wallet?msg=Kupon+berhasil+diklaim!');
    } else {
      // ✅ PATCHED: Atomic Update di MariaDB (Mencegah Race Condition tanpa celah waktu)
      const [result] = await db.execute(
        'UPDATE coupons SET current_uses = current_uses + 1 WHERE code = ? AND current_uses < max_uses',
        [coupon_code],
        {
          method: 'POST',
          endpoint: '/api/wallet/redeem',
          payload: { coupon_code }
        }
      );

      if (result.affectedRows === 0) {
        return isJson
          ? res.status(400).json({ ok: false, message: 'Kupon tidak valid atau kuota sudah habis!' })
          : res.redirect('/wallet?error=Kupon+tidak+valid+atau+kuota+sudah+habis!');
      }

      const [[coupon]] = await db.execute('SELECT * FROM coupons WHERE code = ?', [coupon_code]);
      await db.execute('UPDATE users SET wallet_balance = wallet_balance + ? WHERE id = ?', [
        coupon.discount_amount,
        req.user.id
      ]);

      return isJson
        ? res.json({ ok: true, message: 'Kupon berhasil diklaim secara aman!' })
        : res.redirect('/wallet?msg=Kupon+berhasil+diklaim!');
    }
  } catch (err) {
    return isJson
      ? res.status(500).json({ ok: false, message: err.message })
      : res.redirect('/wallet?error=' + encodeURIComponent(err.message));
  }
};
