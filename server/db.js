const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const usePostgres = Boolean(process.env.DATABASE_URL);

let pgPool = null;
let sqliteDb = null;

if (usePostgres) {
  const { Pool } = require('pg');
  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes('localhost')
      ? false
      : { rejectUnauthorized: false },
  });
} else {
  const { DatabaseSync } = require('node:sqlite');
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  sqliteDb = new DatabaseSync(path.join(dataDir, 'clothes_shop.db'));
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
}

function toSqliteQuery(sql) {
  return sql.replace(/\$\d+/g, '?');
}

async function query(sql, params = []) {
  if (usePostgres) {
    const res = await pgPool.query(sql, params);
    return { rows: res.rows, rowCount: res.rowCount };
  }
  const stmtSql = toSqliteQuery(sql);
  const trimmed = stmtSql.trim().toUpperCase();
  const stmt = sqliteDb.prepare(stmtSql);
  if (trimmed.startsWith('SELECT') || trimmed.includes('RETURNING')) {
    const rows = stmt.all(...params);
    return { rows, rowCount: rows.length };
  }
  const info = stmt.run(...params);
  return { rows: [], rowCount: info.changes, lastInsertRowid: Number(info.lastInsertRowid) };
}

async function initDb() {
  const schemaPg = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      phone VARCHAR(30) DEFAULT '',
      gender VARCHAR(20) DEFAULT '',
      role VARCHAR(20) NOT NULL DEFAULT 'customer',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      category VARCHAR(60) NOT NULL,
      subcategory VARCHAR(60) NOT NULL,
      price INTEGER NOT NULL,
      original_price INTEGER,
      colors TEXT NOT NULL,
      sizes TEXT NOT NULL,
      image TEXT NOT NULL,
      image2 TEXT DEFAULT '',
      badge VARCHAR(30),
      rating REAL DEFAULT 4.5,
      reviews INTEGER DEFAULT 0,
      description TEXT DEFAULT '',
      featured INTEGER DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 50,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(40) PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_email VARCHAR(150) DEFAULT '',
      customer_name VARCHAR(120) NOT NULL,
      customer_phone VARCHAR(30) NOT NULL,
      address TEXT NOT NULL,
      district VARCHAR(100) NOT NULL,
      city VARCHAR(100) NOT NULL,
      note TEXT DEFAULT '',
      payment_method VARCHAR(40) NOT NULL DEFAULT 'cod',
      shipping_method VARCHAR(40) NOT NULL DEFAULT 'standard',
      subtotal INTEGER NOT NULL,
      shipping_fee INTEGER NOT NULL DEFAULT 0,
      voucher_code VARCHAR(50) DEFAULT '',
      discount_amount INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      payment_status VARCHAR(30) NOT NULL DEFAULT 'unpaid',
      status VARCHAR(30) NOT NULL DEFAULT 'confirmed',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id VARCHAR(40) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      name VARCHAR(200) NOT NULL,
      image TEXT NOT NULL,
      color VARCHAR(40) NOT NULL,
      size VARCHAR(20) NOT NULL,
      qty INTEGER NOT NULL,
      price INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id SERIAL PRIMARY KEY,
      email VARCHAR(150) UNIQUE NOT NULL,
      voucher_code VARCHAR(50) DEFAULT '',
      discount_percent INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name VARCHAR(120) NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(150) NOT NULL,
      subject VARCHAR(200) NOT NULL,
      message TEXT NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const schemaSqlite = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      phone TEXT DEFAULT '',
      gender TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL,
      price INTEGER NOT NULL,
      original_price INTEGER,
      colors TEXT NOT NULL,
      sizes TEXT NOT NULL,
      image TEXT NOT NULL,
      image2 TEXT DEFAULT '',
      badge TEXT,
      rating REAL DEFAULT 4.5,
      reviews INTEGER DEFAULT 0,
      description TEXT DEFAULT '',
      featured INTEGER DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 50,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_email TEXT DEFAULT '',
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      address TEXT NOT NULL,
      district TEXT NOT NULL,
      city TEXT NOT NULL,
      note TEXT DEFAULT '',
      payment_method TEXT NOT NULL DEFAULT 'cod',
      shipping_method TEXT NOT NULL DEFAULT 'standard',
      subtotal INTEGER NOT NULL,
      shipping_fee INTEGER NOT NULL DEFAULT 0,
      voucher_code TEXT DEFAULT '',
      discount_amount INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      image TEXT NOT NULL,
      color TEXT NOT NULL,
      size TEXT NOT NULL,
      qty INTEGER NOT NULL,
      price INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      voucher_code TEXT DEFAULT '',
      discount_percent INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `;

  if (usePostgres) {
    await pgPool.query(schemaPg);
    await pgPool.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS voucher_code VARCHAR(50) DEFAULT ''");
    await pgPool.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_amount INTEGER NOT NULL DEFAULT 0");
    await pgPool.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status VARCHAR(30) NOT NULL DEFAULT 'unpaid'");
  } else {
    sqliteDb.exec(schemaSqlite);
    const cols = sqliteDb.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
    if (!cols.includes('voucher_code')) {
      sqliteDb.exec("ALTER TABLE orders ADD COLUMN voucher_code TEXT DEFAULT ''");
    }
    if (!cols.includes('discount_amount')) {
      sqliteDb.exec('ALTER TABLE orders ADD COLUMN discount_amount INTEGER NOT NULL DEFAULT 0');
    }
    if (!cols.includes('payment_status')) {
      sqliteDb.exec("ALTER TABLE orders ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid'");
    }
  }

  await seedInitialData();
}

async function seedInitialData() {
  const existingUsers = await query('SELECT COUNT(*) AS cnt FROM users');
  if (Number(existingUsers.rows[0].cnt) === 0) {
    const adminHash = await bcrypt.hash('Admin@123', 10);
    const userHash = await bcrypt.hash('User@123', 10);
    await query(
      `INSERT INTO users (name, email, password_hash, phone, role) VALUES ($1, $2, $3, $4, $5)`,
      ['Admin Gốc (Super Admin)', 'admin@uniqlo.vn', adminHash, '0901234567', 'super_admin']
    );
    await query(
      `INSERT INTO users (name, email, password_hash, phone, role) VALUES ($1, $2, $3, $4, $5)`,
      ['Admin 1 (Nhân viên Kho)', 'admin1@uniqlo.vn', adminHash, '0902222221', 'admin']
    );
    await query(
      `INSERT INTO users (name, email, password_hash, phone, role) VALUES ($1, $2, $3, $4, $5)`,
      ['Admin 2 (Nhân viên Đơn)', 'admin2@uniqlo.vn', adminHash, '0902222222', 'admin']
    );
    await query(
      `INSERT INTO users (name, email, password_hash, phone, role) VALUES ($1, $2, $3, $4, $5)`,
      ['Nguyễn Minh Anh', 'khachhang@uniqlo.vn', userHash, '0987654321', 'customer']
    );
  } else {
    // Ensure existing DBs upgrade admin@uniqlo.vn to super_admin and have admin1/admin2
    await query(
      `UPDATE users SET role = 'super_admin', name = 'Admin Gốc (Super Admin)' WHERE email = 'admin@uniqlo.vn' AND role != 'super_admin'`
    );
    const adminHash = await bcrypt.hash('Admin@123', 10);
    for (const [name, email, phone] of [
      ['Admin 1 (Nhân viên Kho)', 'admin1@uniqlo.vn', '0902222221'],
      ['Admin 2 (Nhân viên Đơn)', 'admin2@uniqlo.vn', '0902222222'],
    ]) {
      const ex = await query('SELECT id FROM users WHERE email = $1', [email]);
      if (ex.rows.length === 0) {
        await query(
          `INSERT INTO users (name, email, password_hash, phone, role) VALUES ($1, $2, $3, $4, 'admin')`,
          [name, email, adminHash, phone]
        );
      }
    }
  }

  const existingProducts = await query('SELECT COUNT(*) AS cnt FROM products');
  if (Number(existingProducts.rows[0].cnt) === 0) {
    const seedProducts = [
      { name: "Áo Thun Cổ Tròn Cotton Thoáng Khí", category: "men", subcategory: "t-shirts", price: 290000, originalPrice: 390000, colors: ["#ffffff","#000000","#1a3a5c","#8b0000"], sizes: ["XS","S","M","L","XL","XXL"], image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80", badge: "GIẢM GIÁ", rating: 4.5, reviews: 1240, description: "Chất liệu cotton pha thoáng mát, thấm hút mồ hôi tốt, phù hợp mặc hàng ngày.", featured: true },
      { name: "Quần Jogger Thể Thao Co Giãn 4 Chiều", category: "men", subcategory: "pants", price: 590000, originalPrice: null, colors: ["#000000","#2f2f2f","#1a3a5c"], sizes: ["XS","S","M","L","XL","XXL"], image: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=600&q=80", badge: "MỚI", rating: 4.7, reviews: 870, description: "Chất liệu co giãn 4 chiều, lý tưởng cho thể thao và dạo phố.", featured: true },
      { name: "Áo Sơ Mi Flannel Kẻ Caro Dài Tay", category: "men", subcategory: "shirts", price: 690000, originalPrice: 890000, colors: ["#8b0000","#1a3a5c","#2d4a1e"], sizes: ["S","M","L","XL","XXL"], image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80", badge: "GIẢM GIÁ", rating: 4.3, reviews: 540, description: "Vải flannel mềm mịn, giữ ấm tốt cho mùa đông.", featured: false },
      { name: "Áo Khoác Phao Chần Bông Giữ Ấm", category: "men", subcategory: "jackets", price: 1290000, originalPrice: 1590000, colors: ["#000000","#1a3a5c","#4a4a4a"], sizes: ["S","M","L","XL","XXL"], image: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80", badge: "GIẢM GIÁ", rating: 4.8, reviews: 2100, description: "Áo khoác độn bông ấm áp, siêu nhẹ, gấp gọn tiện lợi.", featured: true },
      { name: "Quần Jeans Dáng Ôm Thanh Lịch", category: "men", subcategory: "pants", price: 790000, originalPrice: null, colors: ["#1a3a5c","#000000","#5a4a3a"], sizes: ["28","30","32","34","36"], image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80", badge: null, rating: 4.4, reviews: 980, description: "Denim co giãn nhẹ, dáng ôm vừa vặn thanh lịch.", featured: false },
      { name: "Áo Polo Thể Thao Khô Nhanh", category: "men", subcategory: "polo", price: 490000, originalPrice: null, colors: ["#ffffff","#000000","#1a3a5c","#8b0000","#2d4a1e"], sizes: ["XS","S","M","L","XL","XXL"], image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80", badge: null, rating: 4.6, reviews: 1540, description: "Áo polo khô nhanh, chất liệu thoáng khí, phong cách năng động.", featured: true },
      { name: "Áo Thun Dài Tay Chống Nắng UV", category: "women", subcategory: "t-shirts", price: 390000, originalPrice: null, colors: ["#ffffff","#f5c0c0","#c0d4f5","#000000"], sizes: ["XS","S","M","L","XL"], image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80", badge: "MỚI", rating: 4.6, reviews: 2300, description: "Chống tia UV, thoáng mát, phù hợp cho mùa hè.", featured: true },
      { name: "Quần Tây Ống Rộng Xếp Ly", category: "women", subcategory: "pants", price: 690000, originalPrice: 890000, colors: ["#000000","#f5f5dc","#8b7355"], sizes: ["XS","S","M","L","XL"], image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80", badge: "GIẢM GIÁ", rating: 4.5, reviews: 870, description: "Quần ống rộng thanh lịch, chất liệu mềm rủ đẹp.", featured: true },
      { name: "Áo Khoác Lông Cừu Khóa Kéo", category: "women", subcategory: "jackets", price: 890000, originalPrice: 1190000, colors: ["#f5c0c0","#ffffff","#000000","#c0d4f5"], sizes: ["XS","S","M","L","XL"], image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=600&q=80", badge: "GIẢM GIÁ", rating: 4.9, reviews: 3200, description: "Lông cừu nhân tạo siêu mềm như bông, ấm áp và phong cách.", featured: true },
      { name: "Chân Váy Dài Voan Mềm", category: "women", subcategory: "skirts", price: 590000, originalPrice: null, colors: ["#000000","#f5c0c0","#c0d4f5","#f5f5dc"], sizes: ["XS","S","M","L","XL"], image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80", badge: null, rating: 4.4, reviews: 650, description: "Vải voan nhẹ bay, duyên dáng cho mọi dịp.", featured: false },
      { name: "Áo Thun Dài Tay Gân Tăm", category: "women", subcategory: "t-shirts", price: 290000, originalPrice: null, colors: ["#ffffff","#000000","#f5c0c0","#8b7355"], sizes: ["XS","S","M","L","XL"], image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80", badge: null, rating: 4.3, reviews: 420, description: "Áo tay dài vải gân tăm ôm dáng, cơ bản mà tinh tế.", featured: false },
      { name: "Quần Tây Lửng Công Sở", category: "women", subcategory: "pants", price: 790000, originalPrice: null, colors: ["#000000","#2f2f2f","#8b7355","#f5f5dc"], sizes: ["XS","S","M","L","XL"], image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=600&q=80", badge: null, rating: 4.7, reviews: 1100, description: "Quần lửng thanh lịch, phù hợp đi làm và dạo phố.", featured: true },
      { name: "Áo Thun Họa Tiết Trẻ Em", category: "kids", subcategory: "t-shirts", price: 190000, originalPrice: null, colors: ["#ffffff","#f5c0c0","#c0d4f5","#ffe082"], sizes: ["100","110","120","130","140","150"], image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=600&q=80", badge: "MỚI", rating: 4.5, reviews: 320, description: "Áo thun họa tiết vui nhộn cho bé yêu.", featured: false },
      { name: "Áo Khoác Phao Ấm Trẻ Em", category: "kids", subcategory: "jackets", price: 890000, originalPrice: 1090000, colors: ["#8b0000","#1a3a5c","#f5c0c0"], sizes: ["100","110","120","130","140","150"], image: "https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=600&q=80", badge: "GIẢM GIÁ", rating: 4.8, reviews: 540, description: "Áo khoác ấm, nhẹ, bảo vệ bé trong mùa lạnh.", featured: false },
      { name: "Áo Giữ Nhiệt Cổ Tròn Nam", category: "men", subcategory: "heattech", price: 290000, originalPrice: 490000, colors: ["#ffffff","#000000","#1a3a5c"], sizes: ["XS","S","M","L","XL","XXL"], image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80", badge: "GIẢM GIÁ", rating: 4.9, reviews: 5400, description: "Giữ ấm gấp 2.25 lần sản phẩm thường, mỏng nhẹ.", featured: true },
      { name: "Quần Giữ Nhiệt Nữ", category: "women", subcategory: "heattech", price: 290000, originalPrice: 490000, colors: ["#000000","#1a3a5c","#8b0000"], sizes: ["XS","S","M","L","XL"], image: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=600&q=80", image2: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80", badge: "GIẢM GIÁ", rating: 4.8, reviews: 4200, description: "Quần legging giữ ấm, co giãn thoải mái.", featured: true }
    ];

    for (const p of seedProducts) {
      await query(
        `INSERT INTO products (name, category, subcategory, price, original_price, colors, sizes, image, image2, badge, rating, reviews, description, featured, stock)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [
          p.name,
          p.category,
          p.subcategory,
          p.price,
          p.originalPrice,
          JSON.stringify(p.colors),
          JSON.stringify(p.sizes),
          p.image,
          p.image2,
          p.badge,
          p.rating,
          p.reviews,
          p.description,
          p.featured ? 1 : 0,
          50,
        ]
      );
    }
  }
}

module.exports = {
  query,
  initDb,
  usePostgres,
};
