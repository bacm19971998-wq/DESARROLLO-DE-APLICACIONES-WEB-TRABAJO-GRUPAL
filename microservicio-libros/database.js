
// Importar SQLite y el módulo de rutas
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

// Crear una base de datos independiente para Libros
const db = new DatabaseSync(
    path.join(__dirname, 'libros.db')
);

// Crear la tabla de libros si no existe
db.exec(`
    CREATE TABLE IF NOT EXISTS libros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        autor TEXT NOT NULL,
        disponible INTEGER NOT NULL DEFAULT 1
            CHECK (disponible IN (0, 1))
    )
`);

// Exportar la conexión a la base de datos
module.exports = db;
