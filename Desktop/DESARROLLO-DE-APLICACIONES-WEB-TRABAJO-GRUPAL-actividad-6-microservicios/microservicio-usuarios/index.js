
// Importar las dependencias y la base de datos
const express = require('express');
const cors = require('cors');
const db = require('./database');

// Configurar el servidor
const app = express();
const PORT = 3001;

// Permitir la comunicación con el frontend
app.use(cors());
app.use(express.json());

// Ruta principal del microservicio
app.get('/', (req, res) => {
    res.json({ mensaje: 'Microservicio de Usuarios funcionando' });
});

// Registrar un nuevo usuario
app.post('/usuarios', (req, res) => {
    const { nombre, correo } = req.body || {};

    // Validar los datos ingresados
    if (typeof nombre !== 'string' || !nombre.trim() ||
        typeof correo !== 'string' || !correo.trim()) {
        return res.status(400).json({
            mensaje: 'El nombre y el correo son obligatorios'
        });
    }

    // Verificar que el correo no esté registrado
    const existente = db.prepare(
        'SELECT * FROM usuarios WHERE correo = ?'
    ).get(correo.trim().toLowerCase());

    if (existente) {
        return res.status(409).json({
            mensaje: 'El correo ya está registrado'
        });
    }

    // Guardar el usuario en la base de datos
    const resultado = db.prepare(
        'INSERT INTO usuarios (nombre, correo) VALUES (?, ?)'
    ).run(nombre.trim(), correo.trim().toLowerCase());

    res.status(201).json({
        mensaje: 'Usuario registrado correctamente',
        id: Number(resultado.lastInsertRowid),
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase()
    });
});

// Consultar todos los usuarios registrados
app.get('/usuarios', (req, res) => {
    const usuarios = db.prepare(
        'SELECT * FROM usuarios'
    ).all();

    res.json(usuarios);
});

// Consultar y validar un usuario mediante su ID
app.get('/usuarios/:id', (req, res) => {
    const usuario = db.prepare(
        'SELECT * FROM usuarios WHERE id = ?'
    ).get(req.params.id);

    if (!usuario) {
        return res.status(404).json({
            mensaje: 'Usuario no encontrado'
        });
    }

    res.json(usuario);
});

// Iniciar el servidor del microservicio
app.listen(PORT, () => {
    console.log(`Microservicio de Usuarios activo en http://localhost:${PORT}`);
});
