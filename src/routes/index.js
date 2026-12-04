const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const productController = require('../controllers/product.controller');
const orderController = require('../controllers/order.controller');
const walletController = require('../controllers/wallet.controller');
const adminController = require('../controllers/admin.controller');
const labController = require('../controllers/lab.controller');
const { requireAuth, requireAdmin } = require('../middlewares/auth.middleware');

// Storefront & Katalog
router.get('/', productController.renderHome);
router.get('/product/:id', productController.renderProductDetail);
router.post('/api/products/:id/reviews', requireAuth, productController.addReview);

// Autentikasi & Profil
router.get('/login', authController.renderLogin);
router.post('/login', authController.handleLogin);
router.get('/logout', authController.handleLogout);
router.get('/profile', requireAuth, authController.renderProfile);
router.post('/api/profile/update', requireAuth, authController.updateProfile);

// Transaksi, Pesanan & Invoice
router.post('/api/orders/checkout', requireAuth, orderController.createOrder);
router.get('/orders', requireAuth, orderController.listMyOrders);
router.get('/orders/:id', requireAuth, orderController.viewOrderDetail);
router.get('/api/orders/invoice/download', requireAuth, orderController.downloadInvoice);

// Dompet Digital (VulnPay) & Kupon
router.get('/wallet', requireAuth, walletController.renderWallet);
router.post('/api/wallet/transfer', requireAuth, walletController.transferBalance);
router.post('/api/wallet/redeem', requireAuth, walletController.redeemCoupon);

// Panel Admin & Diagnostik Sistem
router.get('/admin', requireAdmin, adminController.renderDashboard);
router.post('/api/admin/network-ping', requireAdmin, adminController.networkPing);

// Panel Kontrol Lab & Scoreboard
router.get('/lab/scoreboard', labController.renderScoreboard);
router.post('/api/lab/verify-flag', labController.submitFlag);
router.post('/api/lab/mode', labController.switchMode);
router.get('/api/lab/logs', labController.getLogsApi);
router.post('/api/lab/reset-db', labController.handleResetDb);

module.exports = router;
