
// Importar las dependencias y la base de datos
const express = require('express');
const cors = require('cors');
const db = require('./database');

// Configurar el servidor
const app = express();
const PORT = 3002;

// Permitir la comunicación con el frontend
app.use(cors());
app.use(express.json());

// Ruta principal del microservicio
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Libros funcionando'
    });
});

// Registrar un nuevo libro
app.post('/libros', (req, res) => {
    const { titulo, autor } = req.body || {};

    // Validar los datos ingresados
    if (typeof titulo !== 'string' || !titulo.trim() ||
        typeof autor !== 'string' || !autor.trim()) {
        return res.status(400).json({
            mensaje: 'El título y el autor son obligatorios'
        });
    }

    // Guardar el libro en la base de datos
    const resultado = db.prepare(
        'INSERT INTO libros (titulo, autor) VALUES (?, ?)'
    ).run(titulo.trim(), autor.trim());

    res.status(201).json({
        mensaje: 'Libro registrado correctamente',
        id: Number(resultado.lastInsertRowid),
        titulo: titulo.trim(),
        autor: autor.trim(),
        disponible: 1
    });
});

// Consultar todos los libros registrados
app.get('/libros', (req, res) => {
    const libros = db.prepare(
        'SELECT * FROM libros'
    ).all();

    res.json(libros);
});

// Consultar únicamente los libros disponibles
app.get('/libros/disponibles', (req, res) => {
    const libros = db.prepare(
        'SELECT * FROM libros WHERE disponible = 1'
    ).all();

    res.json(libros);
});

// Consultar un libro mediante su ID
app.get('/libros/:id', (req, res) => {
    const libro = db.prepare(
        'SELECT * FROM libros WHERE id = ?'
    ).get(req.params.id);

    if (!libro) {
        return res.status(404).json({
            mensaje: 'Libro no encontrado'
        });
    }

    res.json(libro);
});

// Actualizar la disponibilidad de un libro
app.patch('/libros/:id/disponibilidad', (req, res) => {
    const { disponible } = req.body || {};

    // Validar el estado de disponibilidad
    if (disponible !== 0 && disponible !== 1) {
        return res.status(400).json({
            mensaje: 'La disponibilidad debe ser 0 o 1'
        });
    }

    // Comprobar que el libro exista
    const libro = db.prepare(
        'SELECT * FROM libros WHERE id = ?'
    ).get(req.params.id);

    if (!libro) {
        return res.status(404).json({
            mensaje: 'Libro no encontrado'
        });
    }

    // Actualizar el estado evitando préstamos duplicados
    const resultado = db.prepare(
        'UPDATE libros SET disponible = ? WHERE id = ? AND disponible != ?'
    ).run(disponible, req.params.id, disponible);

    if (resultado.changes === 0) {
        return res.status(409).json({
            mensaje: 'El libro ya tiene ese estado de disponibilidad'
        });
    }

    res.json({
        mensaje: 'Disponibilidad actualizada correctamente',
        id: Number(req.params.id),
        disponible: disponible
    });
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Microservicio de Libros activo en http://localhost:${PORT}`);
});
