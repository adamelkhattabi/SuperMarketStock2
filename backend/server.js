const express = require('express');
const cors = require('cors');
const pool = require('./src/db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ================= PRODUCTS =================

// GET products
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.name as category_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST product
app.post('/api/products', async (req, res) => {
  const {
    name,
    description,
    price,
    stock_quantity,
    category_id,
    sku,
    image_url
  } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO products 
      (name, description, price, stock_quantity, category_id, sku, image_url)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *`,
      [
        name,
        description,
        Number(price),
        Number(stock_quantity),
        category_id ? Number(category_id) : null,
        sku,
        image_url
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("PRODUCT ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// PATCH stock
app.patch('/api/products/:id/stock', async (req, res) => {
  const { id } = req.params;
  const { quantity_change, reason } = req.body;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const productResult = await client.query(
      'SELECT stock_quantity FROM products WHERE id = $1 FOR UPDATE',
      [id]
    );

    const currentStock = productResult.rows[0].stock_quantity;
    const newStock = currentStock + quantity_change;

    if (newStock < 0) throw new Error("Insufficient stock");

    await client.query(
      'UPDATE products SET stock_quantity = $1 WHERE id = $2',
      [newStock, id]
    );

    await client.query(
      `INSERT INTO inventory_movements 
      (product_id, quantity_change, previous_quantity, new_quantity, reason)
      VALUES ($1,$2,$3,$4,$5)`,
      [id, quantity_change, currentStock, newStock, reason]
    );

    await client.query('COMMIT');

    res.json({ success: true, new_stock: newStock });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ================= CATEGORIES =================

// GET categories
app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM categories ORDER BY id ASC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST category (🔥 FIXED)
app.post('/api/categories', async (req, res) => {
  const { name, description } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ error: "Name required" });
    }

    const result = await pool.query(
      `INSERT INTO categories (name, description)
       VALUES ($1,$2)
       RETURNING *`,
      [name, description || null]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error("CATEGORY ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});