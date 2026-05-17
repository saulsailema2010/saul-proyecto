const express = require('express');
const mysql   = require('mysql2');
const app     = express();

// ── 1. CONEXIÓN A LA BASE DE DATOS (RAILWAY) ─────────
const db = mysql.createConnection({
    host:     'autorack.proxy.rlwy.net',
    user:     'root',
    password: 'iwYykFDEkXcIgCGVgvghYMERBLrrVYoE',
    database: 'railway',
    port:     14273
});

db.connect((err) => {
    if (err) {
        console.error('❌ Error de conexión:', err.message);
        return;
    }
    console.log('✅ Conectado a MySQL Railway');
});

// ── 2. MIDDLEWARE ────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(__dirname));

// ── 3. RUTAS DE PRODUCTOS ────────────────────────────
app.get('/api/productos', (req, res) => {
    db.query('SELECT * FROM producto ORDER BY idproducto DESC', (err, rows) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json(rows);
    });
});

app.post('/api/productos', (req, res) => {
    const { nombre_producto, categoria, marca, modelo } = req.body;
    const sql = 'INSERT INTO producto (nombre_producto, categoria, marca, modelo) VALUES (?, ?, ?, ?)';
    db.query(sql, [nombre_producto, categoria, marca, modelo], (err, result) => {
        if (err) return res.status(500).json({ message: '❌ Error: ' + err.message });
        res.status(201).json({ message: '✅ Producto registrado', id: result.insertId });
    });
});

app.put('/api/productos/:id', (req, res) => {
    const { nombre_producto, categoria, marca, modelo } = req.body;
    const sql = 'UPDATE producto SET nombre_producto=?, categoria=?, marca=?, modelo=? WHERE idproducto=?';
    db.query(sql, [nombre_producto, categoria, marca, modelo, req.params.id], (err) => {
        if (err) return res.status(500).json({ message: '❌ Error: ' + err.message });
        res.json({ message: '✅ Producto actualizado' });
    });
});

app.delete('/api/productos/:id', (req, res) => {
    db.query('DELETE FROM producto WHERE idproducto = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: '❌ Error: ' + err.message });
        res.json({ message: '✅ Producto eliminado' });
    });
});

// ── 4. RUTAS DE BODEGA ───────────────────────────────
app.get('/api/bodega', (req, res) => {
    const sql = `
        SELECT b.*, p.nombre_producto 
        FROM bodega b
        LEFT JOIN producto p ON b.id_producto = p.idproducto
        ORDER BY b.id_ingreso DESC
    `;
    db.query(sql, (err, rows) => {
        if (err) return res.status(500).json({ message: '❌ Error: ' + err.message });
        res.json(rows);
    });
});

app.post('/api/bodega', (req, res) => {
    const { id_producto, fecha_ingreso, cantidad, proveedor, bodegacol } = req.body;
    const sql = 'INSERT INTO bodega (id_producto, fecha_ingreso, cantidad, proveedor, bodegacol) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [id_producto, fecha_ingreso, cantidad, proveedor, bodegacol], (err, result) => {
        if (err) return res.status(500).json({ message: '❌ Error: ' + err.message });
        res.status(201).json({ message: '✅ Ingreso a bodega registrado', id: result.insertId });
    });
});

app.delete('/api/bodega/:id', (req, res) => {
    db.query('DELETE FROM bodega WHERE id_ingreso = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: '❌ Error: ' + err.message });
        res.json({ message: '✅ Registro de bodega eliminado' });
    });
});

// ── 5. ARRANCAR EL SERVIDOR ──────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor en puerto: ${PORT}`);
});