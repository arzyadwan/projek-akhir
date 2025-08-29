// user_service/app.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const port = 3001;
const SECRET_KEY = process.env.JWT_SECRET;

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'users_db'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL database: ' + err.stack);
    return;
  }
  console.log('Connected to users_db as id ' + connection.threadId);
});

app.use(bodyParser.json());

// --- API endpoint untuk REGISTER ---
app.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    try {
        const password_hash = await bcrypt.hash(password, 10);
        
        const sql = 'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)';
        connection.query(sql, [username, email, password_hash], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ error: 'Username or email already exists' });
                }
                return res.status(500).json({ error: 'Failed to register user' });
            }
            res.status(201).json({ id: result.insertId, message: 'User registered successfully' });
        });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
}); 

// --- API endpoint untuk LOGIN ---
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    const sql = 'SELECT * FROM users WHERE username = ?';
    connection.query(sql, [username], async (err, results) => {
        if (err) return res.status(500).json({ error: 'Database query failed' });
        
        if (results.length === 0) return res.status(401).json({ error: 'Invalid username or password' });
        
        const user = results[0];
        
        const isMatch = await bcrypt.compare(password, user.password_hash);
        
        if (!isMatch) return res.status(401).json({ error: 'Invalid username or password' });
        
        const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
        
        res.json({ message: 'Login successful', token: token });
    });
});

// Middleware untuk otentikasi
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token == null) return res.status(401).json({ error: 'Token not provided' });
    
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// Endpoint untuk mendapatkan detail satu pengguna (digunakan oleh Order Service)
app.get('/users/:id', (req, res) => {
    connection.query('SELECT id, username FROM users WHERE id = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database query failed' });
        if (results.length === 0) return res.status(404).json({ error: 'User not found' });
        res.json(results[0]);
    });
});

// Endpoint untuk mendapatkan detail beberapa pengguna (digunakan oleh Order Service)
app.post('/users/get-by-ids', (req, res) => {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'Array of user IDs is required' });
    }
    
    connection.query('SELECT id, username FROM users WHERE id IN (?)', [ids], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database query failed' });
        res.json(results);
    });
});

// --- API endpoint CRUD untuk Admin (DILINDUNGI) ---
app.get('/users', authenticateToken, (req, res) => {
    connection.query('SELECT id, username, email FROM users', (err, results) => {
        if (err) return res.status(500).json({ error: 'Database query failed' });
        res.json(results);
    });
});

app.post('/users', authenticateToken, async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: 'Username, email, and password are required' });
    
    try {
        const password_hash = await bcrypt.hash(password, 10);
        connection.query('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)', [username, email, password_hash], (err, result) => {
            if (err) return res.status(500).json({ error: 'Failed to create user' });
            res.status(201).json({ id: result.insertId, message: 'User created by admin successfully' });
        });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.put('/users/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const { username, email } = req.body;
    connection.query('UPDATE users SET username = ?, email = ? WHERE id = ?', [username, email, id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to update user' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
        res.json({ message: 'User updated successfully' });
    });
});

app.delete('/users/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    connection.query('DELETE FROM users WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to delete user' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
        res.json({ message: 'User deleted successfully' });
    });
});

app.listen(port, () => {
    console.log(`User Service running on port ${port}`);
});
