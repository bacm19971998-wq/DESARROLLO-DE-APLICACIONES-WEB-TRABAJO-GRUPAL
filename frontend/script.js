// 🔗 URLs de las 3 APIs (microservicios)
const API_USUARIOS = "http://localhost:3001/usuarios";
const API_LIBROS = "http://localhost:3002/libros";
const API_PRESTAMOS = "http://localhost:3003/prestamos";

// 📌 CAMBIAR DE PESTAÑA
function mostrarSeccion(nombre) {
    document.querySelectorAll('.seccion').forEach(s => s.classList.add('oculto'));
    document.getElementById(nombre).classList.remove('oculto');
    
    document.querySelectorAll('.btn-pestaña').forEach(b => b.classList.remove('activa'));
    event.target.classList.add('activa');

    if(nombre === 'usuarios') cargarUsuarios();
    if(nombre === 'libros') cargarLibrosDisponibles();
    if(nombre === 'prestamos') cargarHistorialPrestamos();
}

// 👥 REGISTRAR Y CARGAR USUARIOS
document.getElementById('formUsuario').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombreUsuario').value;
    const correo = document.getElementById('correoUsuario').value;

    try {
        const res = await fetch(API_USUARIOS, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({nombre, correo})
        });

        if(res.ok) {
            alert("✅ Usuario registrado correctamente");
            document.getElementById('formUsuario').reset();
            cargarUsuarios();
        } else {
            alert("❌ Error al registrar el usuario");
        }
    } catch(err) {
        alert("⚠️ No se pudo conectar al microservicio de Usuarios");
    }
});

async function cargarUsuarios() {
    const res = await fetch(API_USUARIOS);
    const usuarios = await res.json();
    const contenedor = document.getElementById('listaUsuarios');
    contenedor.innerHTML = "";

    usuarios.forEach(u => {
        contenedor.innerHTML += `
        <div class="item">
            <strong>ID:</strong> ${u.id}<br>
            <strong>Nombre:</strong> ${u.nombre}<br>
            <strong>Correo:</strong> ${u.correo}
        </div>`;
    });
}

// 📖 REGISTRAR Y CARGAR LIBROS DISPONIBLES
document.getElementById('formLibro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const titulo = document.getElementById('tituloLibro').value;
    const autor = document.getElementById('autorLibro').value;

    try {
        const res = await fetch(API_LIBROS, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({titulo, autor})
        });

        if(res.ok) {
            alert("✅ Libro registrado correctamente");
            document.getElementById('formLibro').reset();
            cargarLibrosDisponibles();
        } else {
            alert("❌ Error al registrar el libro");
        }
    } catch(err) {
        alert("⚠️ No se pudo conectar al microservicio de Libros");
    }
});

async function cargarLibrosDisponibles() {
    const res = await fetch(`${API_LIBROS}/disponibles`);
    const libros = await res.json();
    const contenedor = document.getElementById('listaLibrosDisponibles');
    contenedor.innerHTML = "";

    libros.forEach(l => {
        contenedor.innerHTML += `
        <div class="item">
            <strong>ID:</strong> ${l.id}<br>
            <strong>Título:</strong> ${l.titulo}<br>
            <strong>Autor:</strong> ${l.autor}
        </div>`;
    });
}

// 📝 REGISTRAR PRÉSTAMOS Y CARGAR HISTORIAL
document.getElementById('formPrestamo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const usuario_id = document.getElementById('idUsuarioPrestamo').value;
    const libro_id = document.getElementById('idLibroPrestamo').value;

    try {
        const res = await fetch(API_PRESTAMOS, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({usuario_id, libro_id})
        });

        if(res.ok) {
            alert("✅ Préstamo realizado correctamente");
            document.getElementById('formPrestamo').reset();
            cargarHistorialPrestamos();
        } else {
            alert("❌ No se pudo realizar el préstamo (verifica IDs)");
        }
    } catch(err) {
        alert("⚠️ No se pudo conectar al microservicio de Préstamos");
    }
});

async function cargarHistorialPrestamos() {
    const res = await fetch(API_PRESTAMOS);
    const prestamos = await res.json();
    const contenedor = document.getElementById('historialPrestamos');
    contenedor.innerHTML = "";

    prestamos.forEach(p => {
        contenedor.innerHTML += `
        <div class="item">
            <strong>Préstamo N°:</strong> ${p.id}<br>
            <strong>Usuario:</strong> ${p.usuario_nombre}<br>
            <strong>Libro:</strong> ${p.libro_titulo}<br>
            <strong>Fecha:</strong> ${p.fecha_prestamo}
        </div>`;
    });
}

window.onload = () => {
    cargarUsuarios();
};
