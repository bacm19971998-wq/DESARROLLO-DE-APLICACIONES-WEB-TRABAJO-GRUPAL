// Obtener elementos del DOM
const pantalla = document.getElementById('pantalla');
const botones = document.querySelectorAll('button');

// Recorrer todos los botones y agregar evento de clic
botones.forEach(boton => {
    boton.addEventListener('click', () => {
        const valor = boton.textContent;

        // Limpiar pantalla
        if (boton.id === 'limpiar') {
            pantalla.value = '';
        }
        // Calcular resultado
        else if (boton.id === 'igual') {
            try {
                // Reemplazar % por cálculo de porcentaje
                let expresion = pantalla.value.replace(/(\d+\.?\d*)%/g, '($1/100)');
                // Evaluar la expresión matemática
                const resultado = eval(expresion);
                pantalla.value = resultado;
            } catch (error) {
                pantalla.value = 'Error';
                setTimeout(() => pantalla.value = '', 1500);
            }
        }
        // Borrar un carácter
        else if (valor === '←') {
            pantalla.value = pantalla.value.slice(0, -1);
        }
        // Agregar valor a la pantalla
        else {
            pantalla.value += valor;
        }
    });
});
