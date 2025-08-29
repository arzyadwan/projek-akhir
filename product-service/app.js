// product_service/app.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const axios = require('axios');

const app = express();
const port = 3003;
const CATEGORY_SERVICE_URL = 'http://localhost:3002';

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'products_db'
});

app.use(bodyParser.json());

// --- API endpoint untuk PRODUCTS ---
app.get('/products', (req, res) => {
    connection.query('SELECT * FROM products', async (err, products) => {
        if (err) return res.status(500).json({ error: 'Database query failed' });

        try {
            const categoryIds = [...new Set(products.map(p => p.category_id))];
            
            const categoriesRes = await axios.post(`${CATEGORY_SERVICE_URL}/categories/get-by-ids`, { ids: categoryIds });
            const categoriesMap = categoriesRes.data.reduce((map, category) => {
                map[category.id] = category.name;
                return map;
            }, {});

            const productsWithCategoryNames = products.map(product => ({
                ...product,
                category_name: categoriesMap[product.category_id] || 'Unknown'
            }));

            res.json(productsWithCategoryNames);
        } catch (error) {
            console.error('Error fetching categories from Category Service:', error.message);
            res.status(500).json({ error: 'Failed to fetch categories' });
        }
    });
});

// Endpoint GET /products/:id untuk Order Service
app.get('/products/:id', (req, res) => {
    connection.query('SELECT id, price, stock FROM products WHERE id = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database query failed' });
        if (results.length === 0) return res.status(404).json({ error: 'Product not found' });
        res.json(results[0]);
    });
});

// Endpoint baru untuk mendapatkan nama produk berdasarkan beberapa ID
app.post('/products/get-by-ids', (req, res) => {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'Array of product IDs is required' });
    }
    
    connection.query('SELECT id, name FROM products WHERE id IN (?)', [ids], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database query failed' });
        res.json(results);
    });
});

app.post('/products', (req, res) => {
    const { name, price, stock, category_id } = req.body;
    if (!name || !price || !stock || !category_id) return res.status(400).json({ error: 'Name, price, stock, and category_id are required' });
    connection.query('INSERT INTO products (name, price, stock, category_id) VALUES (?, ?, ?, ?)', [name, price, stock, category_id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to create product' });
        res.status(201).json({ id: result.insertId, message: 'Product created successfully' });
    });
});

app.put('/products/:id', (req, res) => {
    const { id } = req.params;
    const { name, price, stock, category_id } = req.body;
    const updates = [];
    const values = [];

    if (name) { updates.push('name = ?'); values.push(name); }
    if (price) { updates.push('price = ?'); values.push(price); }
    if (stock) { updates.push('stock = ?'); values.push(stock); }
    if (category_id) { updates.push('category_id = ?'); values.push(category_id); }

    values.push(id);
    connection.query(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`, values, (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to update product' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Product not found' });
        res.json({ message: 'Product updated successfully' });
    });
});

app.delete('/products/:id', (req, res) => {
    const { id } = req.params;
    connection.query('DELETE FROM products WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to delete product' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Product not found' });
        res.json({ message: 'Product deleted successfully' });
    });
});


app.listen(port, () => {
    console.log(`Product Service running on port ${port}`);
});
