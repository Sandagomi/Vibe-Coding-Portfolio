require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

/* --- Simple auth (admin) --- */
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required' });
  if (password !== process.env.ADMIN_PASSWORD) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token });
});

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

/* --- Posts endpoints --- */
app.get('/api/posts', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, excerpt, cover_url, published, published_at
       FROM posts
       WHERE published = true
       ORDER BY published_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

app.get('/api/posts/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const { rows } = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// Admin create/update/delete
app.post('/api/admin/posts', authenticateToken, async (req, res) => {
  const { title, slug, content, excerpt, cover_url, published } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO posts (title, slug, content, excerpt, cover_url, published, published_at)
       VALUES ($1,$2,$3,$4,$5,$6, CASE WHEN $6 THEN NOW() ELSE NULL END)
       RETURNING *`,
      [title, slug, content, excerpt, cover_url, published]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

app.put('/api/admin/posts/:id', authenticateToken, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { title, slug, content, excerpt, cover_url, published } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE posts SET title=$1, slug=$2, content=$3, excerpt=$4, cover_url=$5, published=$6,
       published_at = CASE WHEN $6 THEN COALESCE(published_at, NOW()) ELSE NULL END,
       updated_at = NOW()
       WHERE id=$7 RETURNING *`,
      [title, slug, content, excerpt, cover_url, published, id]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

app.delete('/api/admin/posts/:id', authenticateToken, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    await pool.query('DELETE FROM posts WHERE id=$1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

/* --- Portfolio endpoints (read-only public, admin CRUD optional) --- */
app.get('/api/portfolio', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, title, description, images, project_url FROM portfolio ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

/* --- Start --- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
