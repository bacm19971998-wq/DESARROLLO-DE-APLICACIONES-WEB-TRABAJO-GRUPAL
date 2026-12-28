// Importar las dependencias y la base de datos
const express = require('express');
const cors = require('cors');
const db = require('./database');

// Configurar el servidor y las URLs de los otros microservicios
const app = express();
const PORT = 3003;
const URL_USUARIOS = 'http://localhost:3001';
const URL_LIBROS = 'http://localhost:3002';

// Permitir la comunicación con el frontend y leer JSON
app.use(cors());
app.use(express.json());

// Ruta principal del microservicio
app.get('/', (req, res) => {
    res.json({ mensaje: 'Microservicio de Préstamos funcionando' });
});

// Registrar un nuevo préstamo validando contra Usuarios y Libros
app.post('/prestamos', async (req, res) => {
    const { usuario_id, libro_id } = req.body || {};

    // Validar que se hayan enviado los IDs obligatorios
    if (!usuario_id || !libro_id) {
        return res.status(400).json({
            mensaje: 'El usuario_id y el libro_id son obligatorios'
        });
    }

    try {
        // 1. Validar que el usuario exista en el microservicio de Usuarios
        const respUsuario = await fetch(`${URL_USUARIOS}/usuarios/${usuario_id}`);
        if (!respUsuario.ok) {
            return res.status(404).json({
                mensaje: 'El usuario especificado no existe'
            });
        }
        const usuario = await respUsuario.json();

        // 2. Validar que el libro exista en el microservicio de Libros
        const respLibro = await fetch(`${URL_LIBROS}/libros/${libro_id}`);
        if (!respLibro.ok) {
            return res.status(404).json({
                mensaje: 'El libro especificado no existe'
            });
        }
        const libro = await respLibro.json();

        // 3. Verificar que el libro esté disponible
        if (libro.disponible !== 1) {
            return res.status(409).json({
                mensaje: 'El libro no está disponible para préstamo'
            });
        }

        // 4. Actualizar la disponibilidad del libro a 0 (prestado)
        const respActualizar = await fetch(`${URL_LIBROS}/libros/${libro_id}/disponibilidad`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ disponible: 0 })
        });

        if (!respActualizar.ok) {
            return res.status(409).json({
                mensaje: 'No se pudo actualizar la disponibilidad del libro'
            });
        }

        // 5. Registrar el préstamo en la base de datos independiente
        const fechaPrestamo = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD
        const resultado = db.prepare(`
            INSERT INTO prestamos (usuario_id, libro_id, usuario_nombre, libro_titulo, fecha_prestamo)
            VALUES (?, ?, ?, ?, ?)
        `).run(usuario.id, libro.id, usuario.nombre, libro.titulo, fechaPrestamo);

        res.status(201).json({
            mensaje: 'Préstamo registrado correctamente',
            id: Number(resultado.lastInsertRowid),
            usuario_id: usuario.id,
            usuario_nombre: usuario.nombre,
            libro_id: libro.id,
            libro_titulo: libro.titulo,
            fecha_prestamo: fechaPrestamo
        });

    } catch (error) {
        console.error('Error en la comunicación entre microservicios:', error);
        res.status(503).json({
            mensaje: 'Error al comunicarse con los microservicios de Usuarios o Libros. Verifique que estén activos.'
        });
    }
});

// Consultar el historial completo de préstamos
app.get('/prestamos', (req, res) => {
    const prestamos = db.prepare(
        'SELECT * FROM prestamos ORDER BY id DESC'
    ).all();

    res.json(prestamos);
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Microservicio de Préstamos activo en http://localhost:${PORT}`);
});