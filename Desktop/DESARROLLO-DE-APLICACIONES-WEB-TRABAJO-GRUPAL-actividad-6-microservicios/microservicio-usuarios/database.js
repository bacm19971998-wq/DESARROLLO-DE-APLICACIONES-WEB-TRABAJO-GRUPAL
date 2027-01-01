// Importar SQLite y el módulo de rutas
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

// Crear una base de datos independiente para Usuarios
const db = new DatabaseSync(
    path.join(__dirname, 'usuarios.db')
);

// Crear la tabla de usuarios si no existe
db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT NOT NULL UNIQUE
    )
`);

// Exportar la conexión a la base de datos
module.exports = db;