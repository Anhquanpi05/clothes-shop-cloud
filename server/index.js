require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { query, initDb, usePostgres } = require('./db');
const {
  JWT_SECRET,
  authenticateToken,
  optionalAuth,
  requireAdmin,
  requireSuperAdmin,
} = require('./middleware/auth');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

function mapProductRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    subcategory: row.subcategory,
    price: Number(row.price),
    originalPrice: row.original_price ? Number(row.original_price) : null,
    colors: JSON.parse(row.colors || '[]'),
    sizes: JSON.parse(row.sizes || '[]'),
    image: row.image,
    image2: row.image2 || row.image,
    badge: row.badge || null,
    rating: Number(row.rating || 4.5),
    reviews: Number(row.reviews || 0),
    description: row.description || '',
    featured: Boolean(row.featured),
    stock: Number(row.stock ?? 50),
  };
}

// Healthcheck for Render Public Cloud
app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1 AS ok');
    res.json({
      status: 'ok',
      database: usePostgres ? 'postgresql' : 'sqlite',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// Dynamic /data/products.js backed by PostgreSQL/SQLite so all existing HTML pages stay 100% compatible
app.get('/data/products.js', async (_req, res) => {
  try {
    const result = await query('SELECT * FROM products ORDER BY id ASC');
    const products = result.rows.map(mapProductRow);
    const categories = [
      { id: 'men', label: 'Nam', subcategories: ['t-shirts', 'shirts', 'polo', 'pants', 'jackets', 'heattech'] },
      { id: 'women', label: 'Nữ', subcategories: ['t-shirts', 'pants', 'skirts', 'jackets', 'heattech'] },
      { id: 'kids', label: 'Trẻ Em', subcategories: ['t-shirts', 'jackets'] },
      { id: 'sale', label: 'Sale', subcategories: [] },
    ];
    const collections = [
      { id: 'heattech', name: 'GIỮ NHIỆT', desc: 'Giữ ấm vượt trội, siêu mỏng nhẹ', image: 'https://images.unsplash.com/photo-1483985988635-767283938640?auto=format&fit=crop&w=800&q=80', href: 'products.html?category=heattech' },
      { id: 'airism', name: 'THOÁNG KHÍ', desc: 'Thoáng mát, chống ẩm cả ngày', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80', href: 'products.html?category=airism' },
      { id: 'ultra', name: 'SIÊU NHẸ', desc: 'Siêu nhẹ, ấm áp, gấp gọn tiện lợi', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80', href: 'products.html?category=down' },
    ];
    res.set('Cache-Control', 'no-store');
    res.type('application/javascript').send(
      `const PRODUCTS = ${JSON.stringify(products)};\nconst CATEGORIES = ${JSON.stringify(categories)};\nconst COLLECTIONS = ${JSON.stringify(collections)};\n`
    );
  } catch (err) {
    res.status(500).type('application/javascript').send(`console.error(${JSON.stringify(err.message)});`);
  }
});

// ==================== AUTH SERVICE ====================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu.' });
    }
    const normalized = email.trim().toLowerCase();
    const existing = await query('SELECT id FROM users WHERE email = $1', [normalized]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email đã được sử dụng.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'customer')
       RETURNING id, name, email, phone, gender, role, created_at`,
      [name.trim(), normalized, passwordHash]
    );
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập email và mật khẩu.' });
    }
    const result = await query('SELECT * FROM users WHERE email = $1', [email.trim().toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng.' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        role: user.role,
        createdAt: user.created_at,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  const result = await query(
    'SELECT id, name, email, phone, gender, role, created_at FROM users WHERE id = $1',
    [req.user.id]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
  res.json({ user: result.rows[0] });
});

app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  const { name, phone = '', gender = '' } = req.body;
  const result = await query(
    `UPDATE users SET name = $1, phone = $2, gender = $3
     WHERE id = $4
     RETURNING id, name, email, phone, gender, role`,
    [name, phone, gender, req.user.id]
  );
  res.json({ user: result.rows[0] });
});

app.put('/api/auth/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }
    const uRes = await query('SELECT id, password_hash FROM users WHERE id = $1', [req.user.id]);
    const user = uRes.rows[0];
    if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
      return res.status(401).json({ error: 'Mật khẩu hiện tại không đúng.' });
    }
    const newHash = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, req.user.id]);
    res.json({ message: 'Đổi mật khẩu thành công!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== CATALOG SERVICE ====================
app.get('/api/products', async (_req, res) => {
  const result = await query('SELECT * FROM products ORDER BY id ASC');
  res.json(result.rows.map(mapProductRow));
});

app.post('/api/products', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      category = 'men',
      subcategory = 't-shirts',
      price,
      originalPrice = null,
      colors = ['#000000', '#ffffff'],
      sizes = ['S', 'M', 'L', 'XL'],
      image,
      image2 = '',
      badge = null,
      description = '',
      featured = false,
      stock = 50,
    } = req.body;
    if (!name || !price || !image) {
      return res.status(400).json({ error: 'Tên, giá và ảnh sản phẩm là bắt buộc.' });
    }
    const result = await query(
      `INSERT INTO products (name, category, subcategory, price, original_price, colors, sizes, image, image2, badge, description, featured, stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        name.trim(),
        category,
        subcategory,
        Number(price),
        originalPrice ? Number(originalPrice) : null,
        JSON.stringify(Array.isArray(colors) ? colors : String(colors).split(',').map((s) => s.trim()).filter(Boolean)),
        JSON.stringify(Array.isArray(sizes) ? sizes : String(sizes).split(',').map((s) => s.trim()).filter(Boolean)),
        image.trim(),
        image2 || image.trim(),
        badge || null,
        description,
        featured ? 1 : 0,
        Number(stock),
      ]
    );
    res.status(201).json(mapProductRow(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const {
      name,
      category,
      subcategory,
      price,
      originalPrice = null,
      colors,
      sizes,
      image,
      image2 = '',
      badge = null,
      description = '',
      featured = false,
      stock = 50,
    } = req.body;
    const result = await query(
      `UPDATE products
       SET name=$1, category=$2, subcategory=$3, price=$4, original_price=$5,
           colors=$6, sizes=$7, image=$8, image2=$9, badge=$10, description=$11, featured=$12, stock=$13
       WHERE id=$14
       RETURNING *`,
      [
        name,
        category,
        subcategory,
        Number(price),
        originalPrice ? Number(originalPrice) : null,
        JSON.stringify(Array.isArray(colors) ? colors : String(colors).split(',').map((s) => s.trim()).filter(Boolean)),
        JSON.stringify(Array.isArray(sizes) ? sizes : String(sizes).split(',').map((s) => s.trim()).filter(Boolean)),
        image,
        image2 || image,
        badge || null,
        description,
        featured ? 1 : 0,
        Number(stock),
        id,
      ]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
    res.json(mapProductRow(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  await query('DELETE FROM products WHERE id = $1', [Number(req.params.id)]);
  res.json({ success: true });
});

// ==================== ORDER SERVICE ====================
async function resolveVoucher(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return null;
  const defaults = { UNIQLO10: 10, SAVE20: 20, STUDENT15: 15 };
  if (defaults[code]) return { code, discount_percent: defaults[code] };
  const result = await query(
    'SELECT voucher_code, discount_percent FROM subscribers WHERE UPPER(voucher_code) = $1 AND discount_percent > 0 LIMIT 1',
    [code]
  );
  if (result.rows[0]) {
    return { code: result.rows[0].voucher_code, discount_percent: Number(result.rows[0].discount_percent) };
  }
  return null;
}

async function hydrateOrder(o) {
  const itemsRes = await query('SELECT * FROM order_items WHERE order_id = $1', [o.id]);
  return {
    id: o.id,
    userId: o.user_id,
    email: o.customer_email,
    subtotal: Number(o.subtotal),
    shipping: Number(o.shipping_fee),
    voucherCode: o.voucher_code || '',
    discountAmount: Number(o.discount_amount || 0),
    total: Number(o.total),
    paymentStatus: o.payment_status || 'unpaid',
    status: o.status,
    payment: o.payment_method,
    shippingMethod: o.shipping_method,
    createdAt: o.created_at,
    shippingInfo: {
      name: o.customer_name,
      phone: o.customer_phone,
      address: o.address,
      district: o.district,
      city: o.city,
      note: o.note,
    },
    items: itemsRes.rows.map((it) => ({
      productId: it.product_id,
      name: it.name,
      image: it.image,
      color: it.color,
      size: it.size,
      qty: Number(it.qty),
      price: Number(it.price),
    })),
  };
}

app.post('/api/orders', optionalAuth, async (req, res) => {
  try {
    const {
      email = '',
      items = [],
      shipping = 0,
      shippingInfo = {},
      payment = 'cod',
      shippingMethod = 'standard',
      voucherCode = '',
    } = req.body;

    if (!items.length || !shippingInfo.name || !shippingInfo.phone || !shippingInfo.address) {
      return res.status(400).json({ error: 'Thiếu thông tin giao hàng hoặc sản phẩm.' });
    }

    let subtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const pRes = await query('SELECT id, name, price, image, stock FROM products WHERE id = $1', [Number(item.productId)]);
      const prod = pRes.rows[0];
      if (!prod) {
        return res.status(400).json({ error: `Sản phẩm ID ${item.productId} không tồn tại.` });
      }
      const qty = Math.max(1, Number(item.qty || 1));
      if (prod.stock < qty) {
        return res.status(400).json({ error: `Sản phẩm "${prod.name}" chỉ còn ${prod.stock} sản phẩm.` });
      }
      subtotal += Number(prod.price) * qty;
      verifiedItems.push({
        productId: prod.id,
        name: prod.name,
        image: prod.image,
        color: item.color || '#000000',
        size: item.size || 'M',
        qty,
        price: Number(prod.price),
      });
    }

    let appliedCode = '';
    let discountAmount = 0;
    if (voucherCode) {
      const v = await resolveVoucher(voucherCode);
      if (v) {
        appliedCode = v.code;
        discountAmount = Math.round((subtotal * v.discount_percent) / 100);
      }
    }

    const total = Math.max(0, subtotal - discountAmount) + Number(shipping || 0);
    const orderId = 'UQ' + Date.now();
    const initialStatus = payment === 'cod' ? 'confirmed' : 'pending_payment';

    await query(
      `INSERT INTO orders (id, user_id, customer_email, customer_name, customer_phone, address, district, city, note, payment_method, shipping_method, subtotal, shipping_fee, voucher_code, discount_amount, total, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
      [
        orderId,
        req.user ? req.user.id : null,
        email || req.user?.email || '',
        shippingInfo.name,
        shippingInfo.phone,
        shippingInfo.address,
        shippingInfo.district || '',
        shippingInfo.city || '',
        shippingInfo.note || '',
        payment,
        shippingMethod,
        subtotal,
        Number(shipping || 0),
        appliedCode,
        discountAmount,
        total,
        initialStatus,
      ]
    );

    for (const vi of verifiedItems) {
      await query(
        `INSERT INTO order_items (order_id, product_id, name, image, color, size, qty, price)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [orderId, vi.productId, vi.name, vi.image, vi.color, vi.size, vi.qty, vi.price]
      );
      await query('UPDATE products SET stock = stock - $1 WHERE id = $2', [vi.qty, vi.productId]);
    }

    const orderRes = await query('SELECT * FROM orders WHERE id = $1', [orderId]);
    res.status(201).json(await hydrateOrder(orderRes.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const orderRes = await query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    const order = orderRes.rows[0];
    if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn hàng của bạn.' });
    if (!['confirmed', 'pending_payment'].includes(order.status)) {
      return res.status(400).json({ error: 'Chỉ có thể hủy đơn hàng ở trạng thái Chờ thanh toán hoặc Đã xác nhận.' });
    }
    await query("UPDATE orders SET status = 'cancelled' WHERE id = $1", [order.id]);
    const itemsRes = await query('SELECT product_id, qty FROM order_items WHERE order_id = $1', [order.id]);
    for (const it of itemsRes.rows) {
      if (it.product_id) {
        await query('UPDATE products SET stock = stock + $1 WHERE id = $2', [Number(it.qty), Number(it.product_id)]);
      }
    }
    const updated = await query('SELECT * FROM orders WHERE id = $1', [order.id]);
    res.json(await hydrateOrder(updated.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function syncPendingBankOrders(orders) {
  const apiUrl = process.env.SIEUTHICODE_API_URL || '';
  if (!apiUrl) return;
  const pending = orders.filter((o) => o.status === 'pending_payment' || o.payment_status !== 'paid');
  if (!pending.length) return;
  try {
    const resp = await fetch(apiUrl);
    const json = await resp.json().catch(() => ({}));
    const list = json.transactions || json.TranList || json.data || [];
    if (!Array.isArray(list) || !list.length) return;

    for (const order of pending) {
      const targetCode = String(order.id).toUpperCase();
      const matched = list.some((tx) => {
        if (tx.type && String(tx.type).toUpperCase() !== 'IN') return false;
        const desc = String(tx.description || tx.addDescription || tx.memo || tx.content || '').toUpperCase();
        const amt = Number(tx.creditAmount || tx.amount || tx.money || 0);
        return desc.includes(targetCode) && amt >= Number(order.total);
      });
      if (matched) {
        await query("UPDATE orders SET payment_status = 'paid', status = 'confirmed' WHERE id = $1", [order.id]);
        order.payment_status = 'paid';
        order.status = 'confirmed';
      }
    }
  } catch {}
}

app.get('/api/orders/my', authenticateToken, async (req, res) => {
  const result = await query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
  await syncPendingBankOrders(result.rows);
  const orders = await Promise.all(result.rows.map(hydrateOrder));
  res.json(orders);
});

app.get('/api/orders/track', async (req, res) => {
  const orderId = String(req.query.id || '').trim().toUpperCase().replace(/^#/, '');
  const phone = String(req.query.phone || '').trim();
  if (!orderId || !phone) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ mã đơn hàng và số điện thoại.' });
  }
  const result = await query(
    'SELECT * FROM orders WHERE UPPER(id) = $1 AND customer_phone = $2',
    [orderId, phone]
  );
  if (!result.rows[0]) {
    return res.status(404).json({ error: 'Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại này.' });
  }
  await syncPendingBankOrders(result.rows);
  res.json(await hydrateOrder(result.rows[0]));
});

app.get('/api/orders/:id', async (req, res) => {
  const result = await query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  res.json(await hydrateOrder(result.rows[0]));
});

app.get('/api/orders/:id/check-payment', async (req, res) => {
  try {
    const result = await query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    const order = result.rows[0];
    if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
    if (order.payment_status === 'paid') {
      return res.json({ paid: true, paymentStatus: 'paid' });
    }

    const apiUrl = process.env.SIEUTHICODE_API_URL || '';
    if (!apiUrl) {
      return res.json({ paid: false, paymentStatus: 'unpaid', configured: false });
    }

    const resp = await fetch(apiUrl);
    const json = await resp.json().catch(() => ({}));
    const list = json.transactions || json.TranList || json.data || [];
    const targetCode = String(order.id).toUpperCase();
    const matched = Array.isArray(list) && list.some((tx) => {
      if (tx.type && String(tx.type).toUpperCase() !== 'IN') return false;
      const desc = String(tx.description || tx.addDescription || tx.memo || tx.content || '').toUpperCase();
      const amt = Number(tx.creditAmount || tx.amount || tx.money || 0);
      return desc.includes(targetCode) && amt >= Number(order.total);
    });

    if (matched) {
      await query("UPDATE orders SET payment_status = 'paid', status = 'confirmed' WHERE id = $1", [order.id]);
      return res.json({ paid: true, paymentStatus: 'paid', status: 'confirmed' });
    }
    return res.json({ paid: false, paymentStatus: 'unpaid', configured: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ADMIN SERVICE ====================
app.get('/api/admin/stats', authenticateToken, requireAdmin, async (_req, res) => {
  const prodCount = await query('SELECT COUNT(*) AS cnt FROM products');
  const orderCount = await query('SELECT COUNT(*) AS cnt FROM orders');
  const userCount = await query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'customer'");
  const revenueRes = await query("SELECT COALESCE(SUM(total), 0) AS total FROM orders WHERE status != 'cancelled'");
  res.json({
    totalProducts: Number(prodCount.rows[0].cnt),
    totalOrders: Number(orderCount.rows[0].cnt),
    totalCustomers: Number(userCount.rows[0].cnt),
    totalRevenue: Number(revenueRes.rows[0].total),
  });
});

app.get('/api/admin/orders', authenticateToken, requireAdmin, async (_req, res) => {
  const result = await query('SELECT * FROM orders ORDER BY created_at DESC');
  await syncPendingBankOrders(result.rows);
  const orders = await Promise.all(result.rows.map(hydrateOrder));
  res.json(orders);
});

app.patch('/api/admin/orders/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  const allowed = ['pending_payment', 'confirmed', 'shipping', 'delivered', 'cancelled'];
  const { status } = req.body;
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
  const result = await query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [status, req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  res.json(await hydrateOrder(result.rows[0]));
});

// ==================== SUPER ADMIN: SUB-ADMIN MANAGEMENT ====================
app.get('/api/admin/admins', authenticateToken, requireSuperAdmin, async (_req, res) => {
  const result = await query(
    "SELECT id, name, email, phone, role, created_at FROM users WHERE role IN ('super_admin', 'admin') ORDER BY id ASC"
  );
  res.json(result.rows);
});

app.post('/api/admin/admins', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { name, email, password, phone = '' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên, email và mật khẩu.' });
    }
    const normalized = email.trim().toLowerCase();
    const existing = await query('SELECT id FROM users WHERE email = $1', [normalized]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email này đã tồn tại.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO users (name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, 'admin')
       RETURNING id, name, email, phone, role, created_at`,
      [name.trim(), normalized, passwordHash, phone]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/admins/:id', authenticateToken, requireSuperAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const target = await query('SELECT id, role FROM users WHERE id = $1', [id]);
  if (!target.rows[0]) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
  if (target.rows[0].role === 'super_admin') {
    return res.status(400).json({ error: 'Không thể xóa tài khoản Admin gốc.' });
  }
  await query('DELETE FROM users WHERE id = $1', [id]);
  res.json({ success: true });
});

// ==================== SUBSCRIBERS & VOUCHER SERVICE ====================
app.post('/api/subscribers', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Vui lòng nhập email hợp lệ.' });
    }
    const existing = await query('SELECT id FROM subscribers WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.json({ message: 'Email này đã đăng ký nhận ưu đãi trước đó.' });
    }
    await query('INSERT INTO subscribers (email) VALUES ($1)', [email]);
    res.status(201).json({ message: 'Đã đăng ký nhận ưu đãi thành công!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/subscribers', authenticateToken, requireAdmin, async (_req, res) => {
  const result = await query('SELECT * FROM subscribers ORDER BY id DESC');
  res.json(result.rows);
});

app.post('/api/admin/subscribers/:id/voucher', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const voucherCode = String(req.body.voucher_code || '').trim().toUpperCase();
    const discountPercent = Math.min(100, Math.max(1, Number(req.body.discount_percent || 0)));
    if (!voucherCode || !discountPercent) {
      return res.status(400).json({ error: 'Vui lòng nhập mã voucher và % giảm giá (1-100).' });
    }
    const result = await query(
      'UPDATE subscribers SET voucher_code = $1, discount_percent = $2 WHERE id = $3 RETURNING *',
      [voucherCode, discountPercent, id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Không tìm thấy khách hàng.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/vouchers/check', async (req, res) => {
  const v = await resolveVoucher(req.query.code);
  if (v) return res.json({ valid: true, ...v });
  return res.status(404).json({ valid: false, error: 'Mã giảm giá không hợp lệ hoặc chưa được kích hoạt.' });
});

// ==================== PRODUCT REVIEWS SERVICE ====================
app.get('/api/products/:id/reviews', async (req, res) => {
  const result = await query(
    'SELECT id, product_id, author_name, rating, comment, created_at FROM reviews WHERE product_id = $1 ORDER BY id DESC',
    [Number(req.params.id)]
  );
  res.json(result.rows);
});

app.post('/api/products/:id/reviews', optionalAuth, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const rating = Math.min(5, Math.max(1, Number(req.body.rating || 5)));
    const comment = String(req.body.comment || '').trim();
    const authorName = String(req.body.author_name || req.user?.name || 'Khách hàng').trim();
    if (!comment) return res.status(400).json({ error: 'Vui lòng nhập nội dung đánh giá.' });

    const inserted = await query(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, product_id, author_name, rating, comment, created_at`,
      [productId, req.user ? req.user.id : null, authorName, rating, comment]
    );

    const agg = await query(
      'SELECT COUNT(*) AS cnt, COALESCE(AVG(rating), 4.5) AS avg_rating FROM reviews WHERE product_id = $1',
      [productId]
    );
    const newCount = Number(agg.rows[0].cnt);
    const newAvg = Math.round(Number(agg.rows[0].avg_rating) * 10) / 10;
    await query('UPDATE products SET rating = $1, reviews = $2 WHERE id = $3', [newAvg, newCount, productId]);

    res.status(201).json({ review: inserted.rows[0], rating: newAvg, reviews: newCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ADMIN CUSTOMERS & ANALYTICS ====================
app.get('/api/admin/customers', authenticateToken, requireAdmin, async (_req, res) => {
  const usersRes = await query(
    "SELECT id, name, email, phone, created_at FROM users WHERE role = 'customer' ORDER BY id DESC"
  );
  const customers = [];
  for (const u of usersRes.rows) {
    const agg = await query(
      "SELECT COUNT(*) AS order_count, COALESCE(SUM(total), 0) AS total_spent FROM orders WHERE user_id = $1 AND status != 'cancelled'",
      [u.id]
    );
    const sub = await query('SELECT voucher_code, discount_percent FROM subscribers WHERE email = $1', [u.email]);
    customers.push({
      ...u,
      orderCount: Number(agg.rows[0].order_count),
      totalSpent: Number(agg.rows[0].total_spent),
      voucherCode: sub.rows[0]?.voucher_code || '',
      discountPercent: Number(sub.rows[0]?.discount_percent || 0),
    });
  }
  res.json(customers);
});

app.post('/api/admin/customers/:id/voucher', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userRes = await query("SELECT id, email FROM users WHERE id = $1 AND role = 'customer'", [Number(req.params.id)]);
    const customer = userRes.rows[0];
    if (!customer) return res.status(404).json({ error: 'Không tìm thấy khách hàng.' });

    const voucherCode = String(req.body.voucher_code || '').trim().toUpperCase();
    const discountPercent = Math.min(100, Math.max(1, Number(req.body.discount_percent || 0)));
    if (!voucherCode || !discountPercent) {
      return res.status(400).json({ error: 'Vui lòng nhập mã voucher và % giảm giá (1-100).' });
    }

    const existing = await query('SELECT id FROM subscribers WHERE email = $1', [customer.email]);
    if (existing.rows.length > 0) {
      await query('UPDATE subscribers SET voucher_code = $1, discount_percent = $2 WHERE email = $3', [
        voucherCode,
        discountPercent,
        customer.email,
      ]);
    } else {
      await query('INSERT INTO subscribers (email, voucher_code, discount_percent) VALUES ($1, $2, $3)', [
        customer.email,
        voucherCode,
        discountPercent,
      ]);
    }
    res.json({ email: customer.email, voucher_code: voucherCode, discount_percent: discountPercent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/analytics', authenticateToken, requireAdmin, async (_req, res) => {
  const statusRes = await query(
    'SELECT status, COUNT(*) AS cnt, COALESCE(SUM(total), 0) AS revenue FROM orders GROUP BY status'
  );
  const topRes = await query(`
    SELECT oi.product_id, oi.name, SUM(oi.qty) AS total_qty, SUM(oi.qty * oi.price) AS total_sales
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    WHERE o.status != 'cancelled'
    GROUP BY oi.product_id, oi.name
    ORDER BY total_qty DESC
    LIMIT 5
  `);
  res.json({
    statusBreakdown: statusRes.rows.map((r) => ({
      status: r.status,
      count: Number(r.cnt),
      revenue: Number(r.revenue),
    })),
    topProducts: topRes.rows.map((r) => ({
      productId: r.product_id,
      name: r.name,
      totalQty: Number(r.total_qty),
      totalSales: Number(r.total_sales),
    })),
  });
});

// ==================== CONTACT / SUPPORT SERVICE ====================
app.post('/api/contacts', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim();
    const subject = String(req.body.subject || 'Hỗ trợ khách hàng').trim();
    const message = String(req.body.message || '').trim();
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ họ tên, email và nội dung.' });
    }
    const result = await query(
      `INSERT INTO contacts (name, email, subject, message) VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, email, subject, message]
    );
    res.status(201).json({ message: 'Đã gửi yêu cầu hỗ trợ! Chúng tôi sẽ phản hồi sớm.', contact: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/contacts', authenticateToken, requireAdmin, async (_req, res) => {
  const result = await query('SELECT * FROM contacts ORDER BY id DESC');
  res.json(result.rows);
});

app.patch('/api/admin/contacts/:id/resolve', authenticateToken, requireAdmin, async (req, res) => {
  const result = await query(
    "UPDATE contacts SET status = 'resolved' WHERE id = $1 RETURNING *",
    [Number(req.params.id)]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Không tìm thấy yêu cầu.' });
  res.json(result.rows[0]);
});

// Serve clothes-shop static frontend
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[UNIQLO CLOTHES-SHOP] Server running on http://localhost:${PORT} (${usePostgres ? 'PostgreSQL' : 'SQLite'})`);
    });
  })
  .catch((err) => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });
