// Importar SQLite y el módulo de rutas
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

// Crear una base de datos independiente para Préstamos
const db = new DatabaseSync(
    path.join(__dirname, 'prestamos.db')
);

// Crear la tabla de préstamos si no existe
db.exec(`
    CREATE TABLE IF NOT EXISTS prestamos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        libro_id INTEGER NOT NULL,
        usuario_nombre TEXT NOT NULL,
        libro_titulo TEXT NOT NULL,
        fecha_prestamo TEXT NOT NULL
    )
`);

// Exportar la conexión a la base de datos
module.exports = db;