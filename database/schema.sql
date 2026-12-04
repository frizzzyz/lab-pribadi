-- ============================================================================
-- VULNMART SECURITY LAB - MARIADB DATABASE SCHEMA
-- Engine: MariaDB / MySQL (InnoDB)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS vulnmart_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Buat user khusus aplikasi Node.js dengan mysql_native_password
-- (Mencegah error auth_gssapi_client pada MariaDB Windows)
CREATE USER IF NOT EXISTS 'lab'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('lab123');
CREATE USER IF NOT EXISTS 'lab'@'127.0.0.1' IDENTIFIED VIA mysql_native_password USING PASSWORD('lab123');
GRANT ALL PRIVILEGES ON vulnmart_db.* TO 'lab'@'localhost';
GRANT ALL PRIVILEGES ON vulnmart_db.* TO 'lab'@'127.0.0.1';
FLUSH PRIVILEGES;

USE vulnmart_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS lab_audit_logs;
DROP TABLE IF EXISTS lab_challenges;
DROP TABLE IF EXISTS wallet_transactions;
DROP TABLE IF EXISTS coupons;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Tabel Users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(60) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    -- Sengaja menggunakan MD5 di mode rentan untuk latihan SQLi & Hash Cracking
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('customer', 'seller', 'admin') NOT NULL DEFAULT 'customer',
    wallet_balance DECIMAL(15, 2) NOT NULL DEFAULT 150000.00,
    shipping_address VARCHAR(255) DEFAULT 'Jl. Siber Raya No. 404, Jakarta',
    avatar_path VARCHAR(255) DEFAULT '/uploads/avatars/default.png',
    reset_token VARCHAR(120) DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabel Products
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT 'Elektronik',
    description TEXT NOT NULL,
    price DECIMAL(15, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 10,
    -- is_published = 0 menyembunyikan produk rahasia (Target UNION SQL Injection)
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    image_url VARCHAR(255) DEFAULT '/css/product-placeholder.svg',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabel Reviews (Target Stored XSS)
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT NOT NULL DEFAULT 5,
    comment TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Tabel Orders (Target IDOR, Business Logic Price Tampering, & LFI)
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(15, 2) NOT NULL,
    status ENUM('pending', 'paid', 'shipped', 'cancelled') NOT NULL DEFAULT 'paid',
    shipping_address TEXT NOT NULL,
    invoice_file VARCHAR(255) DEFAULT NULL,
    secret_note VARCHAR(255) DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Tabel Order Items
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(15, 2) NOT NULL,
    CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Tabel Coupons (Target Race Condition)
CREATE TABLE coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discount_amount DECIMAL(15, 2) NOT NULL,
    max_uses INT NOT NULL DEFAULT 1,
    current_uses INT NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 7. Tabel Wallet Transactions (Target CSRF & Negative Transfer Logic Flaw)
CREATE TABLE wallet_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    note VARCHAR(255) DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wallet_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_wallet_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Tabel Lab Challenges (Scoreboard & Hints)
CREATE TABLE lab_challenges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(60) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(80) NOT NULL,
    difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL DEFAULT 'Easy',
    points INT NOT NULL DEFAULT 100,
    flag_code VARCHAR(120) NOT NULL UNIQUE,
    is_solved TINYINT(1) NOT NULL DEFAULT 0,
    solved_at DATETIME DEFAULT NULL,
    description TEXT NOT NULL,
    hint_1 TEXT NOT NULL,
    hint_2 TEXT NOT NULL,
    remediation_guide TEXT NOT NULL
) ENGINE=InnoDB;

-- 9. Tabel Lab Audit Logs (Blue Team Live SQL & HTTP Monitor)
CREATE TABLE lab_audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    method VARCHAR(10) NOT NULL,
    endpoint VARCHAR(255) NOT NULL,
    request_payload TEXT DEFAULT NULL,
    executed_sql TEXT DEFAULT NULL,
    security_mode VARCHAR(20) NOT NULL DEFAULT 'vulnerable',
    ip_address VARCHAR(60) DEFAULT '127.0.0.1',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
