// Estado de la aplicación
let modoEdicion = false;
let peliculaEditandoId = null;

// Elementos del DOM
const elementos = {
    form: document.getElementById('pelicula-form'),
    tablaBody: document.getElementById('peliculas-body'),
    mensajeVacio: document.getElementById('mensaje-vacio'),
    btnCancelar: document.getElementById('btn-cancelar'),
    contadorPeliculas: document.getElementById('contador-peliculas'),
    formTitle: document.getElementById('form-title'),
    btnSubmitText: document.getElementById('btn-submit-text'),

    // Campos del formulario
    peliculaId: document.getElementById('pelicula-id'),
    titulo: document.getElementById('titulo'),
    director: document.getElementById('director'),
    año: document.getElementById('año'),
    genero: document.getElementById('genero'),
    duracion: document.getElementById('duracion'),
    calificacion: document.getElementById('calificacion')
};

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', function() {
    inicializarEventos();
    verificarHashURL();
});

// Inicializar eventos
function inicializarEventos() {
    // Formulario
    elementos.form.addEventListener('submit', manejarSubmitFormulario);
    elementos.btnCancelar.addEventListener('click', cancelarEdicion);

    // Botones de editar y eliminar (event delegation)
    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-editar')) {
            const btn = e.target.closest('.btn-editar');
            const id = btn.dataset.id;
            editarPelicula(id);
        }

        if (e.target.closest('.btn-eliminar')) {
            const btn = e.target.closest('.btn-eliminar');
            const id = btn.dataset.id;
            eliminarPelicula(id);
        }
    });

    // Validación en tiempo real
    const inputs = elementos.form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            validarCampo(this);
        });
    });
}

// Verificar hash en URL para abrir formulario en modo edición
function verificarHashURL() {
    const hash = window.location.hash;
    if (hash.startsWith('#editar-')) {
        const id = hash.replace('#editar-', '');
        editarPelicula(id);
    } else if (hash === '#nueva') {
        // Solo desplazar al formulario
        elementos.form.scrollIntoView({ behavior: 'smooth' });
    }
}

// Llenar formulario con datos de película para editar
function editarPelicula(id) {
    // Buscar la fila correspondiente en la tabla
    const fila = document.querySelector(`.btn-editar[data-id="${id}"]`)?.closest('tr');
    if (!fila) {
        console.error('No se encontró la película con ID:', id);
        return;
    }

    // Extraer datos de las celdas (asumiendo estructura conocida)
    const celdas = fila.querySelectorAll('td');
    const datos = {
        id: id,
        titulo: celdas[0].textContent.trim(),
        director: celdas[1].textContent.trim(),
        año: parseInt(celdas[2].textContent.trim()),
        genero: celdas[3].textContent.trim(),
        duracion: celdas[4].textContent.trim(),
        calificacion: null
    };

    // Extraer duración (puede contener "min" o "-")
    const duracionMatch = datos.duracion.match(/(\d+)/);
    datos.duracion = duracionMatch ? parseInt(duracionMatch[1]) : '';

    // Extraer calificación de la celda de calificación (contiene estrellas y número)
    const calificacionCell = celdas[5];
    const ratingMatch = calificacionCell.textContent.match(/\(([\d.]+)\)/);
    datos.calificacion = ratingMatch ? parseFloat(ratingMatch[1]) : '';

    // Llenar formulario
    prepararEdicion(datos);
}

// Preparar formulario para edición
function prepararEdicion(pelicula) {
    modoEdicion = true;
    peliculaEditandoId = pelicula.id;

    // Llenar formulario
    elementos.peliculaId.value = pelicula.id;
    elementos.titulo.value = pelicula.titulo;
    elementos.director.value = pelicula.director;
    elementos.año.value = pelicula.año;
    elementos.genero.value = pelicula.genero;
    elementos.duracion.value = pelicula.duracion || '';
    elementos.calificacion.value = pelicula.calificacion || '';

    // Actualizar UI
    elementos.formTitle.textContent = 'Editar Película';
    elementos.btnSubmitText.textContent = 'Actualizar Película';
    elementos.btnCancelar.style.display = 'block';

    // Cambiar acción del formulario
    elementos.form.action = `/peliculas/${pelicula.id}/actualizar`;
    elementos.form.method = 'POST';

    // Desplazar al formulario
    elementos.form.scrollIntoView({ behavior: 'smooth' });
}

// Cancelar edición
function cancelarEdicion() {
    modoEdicion = false;
    peliculaEditandoId = null;
    limpiarFormulario();

    // Actualizar UI
    elementos.formTitle.textContent = 'Nueva Película';
    elementos.btnSubmitText.textContent = 'Guardar Película';
    elementos.btnCancelar.style.display = 'none';

    // Restaurar acción del formulario (crear nueva)
    elementos.form.action = '/peliculas';
    elementos.form.method = 'POST';
}

// Limpiar formulario
function limpiarFormulario() {
    elementos.form.reset();
    elementos.peliculaId.value = '';

    // Remover clases de validación
    const inputs = elementos.form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.classList.remove('is-valid', 'is-invalid');
    });
}

// Validar campo individual
function validarCampo(campo) {
    const valor = campo.value.trim();
    const tipo = campo.type;
    const nombre = campo.id;

    // Remover clases previas
    campo.classList.remove('is-valid', 'is-invalid');

    // Validar según campo
    let valido = true;
    let mensaje = '';

    if (campo.required && !valor) {
        valido = false;
        mensaje = 'Este campo es requerido';
    } else if (nombre === 'año' && valor) {
        const año = parseInt(valor);
        if (isNaN(año) || año < 1888 || año > 2030) {
            valido = false;
            mensaje = 'El año debe estar entre 1888 y 2030';
        }
    } else if (nombre === 'duracion' && valor) {
        const duracion = parseInt(valor);
        if (isNaN(duracion) || duracion <= 0) {
            valido = false;
            mensaje = 'La duración debe ser positiva';
        }
    } else if (nombre === 'calificacion' && valor) {
        const calificacion = parseFloat(valor);
        if (isNaN(calificacion) || calificacion < 0 || calificacion > 10) {
            valido = false;
            mensaje = 'La calificación debe estar entre 0 y 10';
        }
    }

    if (!valido) {
        campo.classList.add('is-invalid');
        const feedback = campo.nextElementSibling;
        if (feedback && feedback.classList.contains('invalid-feedback')) {
            feedback.textContent = mensaje;
        }
    } else if (valor) {
        campo.classList.add('is-valid');
    }
}

// Validar formulario completo
function validarFormulario() {
    let valido = true;

    // Validar campos requeridos
    const camposRequeridos = [
        { elemento: elementos.titulo, mensaje: 'El título es requerido' },
        { elemento: elementos.director, mensaje: 'El director es requerido' },
        { elemento: elementos.año, mensaje: 'El año es requerido' },
        { elemento: elementos.genero, mensaje: 'El género es requerido' }
    ];

    camposRequeridos.forEach(campo => {
        if (!campo.elemento.value.trim()) {
            marcarInvalido(campo.elemento, campo.mensaje);
            valido = false;
        } else {
            marcarValido(campo.elemento);
        }
    });

    // Validar año
    const año = parseInt(elementos.año.value);
    if (año < 1888 || año > 2030) {
        marcarInvalido(elementos.año, 'El año debe estar entre 1888 y 2030');
        valido = false;
    }

    // Validar duración
    if (elementos.duracion.value && parseInt(elementos.duracion.value) <= 0) {
        marcarInvalido(elementos.duracion, 'La duración debe ser positiva');
        valido = false;
    }

    // Validar calificación
    if (elementos.calificacion.value) {
        const calificacion = parseFloat(elementos.calificacion.value);
        if (calificacion < 0 || calificacion > 10) {
            marcarInvalido(elementos.calificacion, 'La calificación debe estar entre 0 y 10');
            valido = false;
        }
    }

    return valido;
}

// Marcar campo como inválido
function marcarInvalido(elemento, mensaje) {
    elemento.classList.remove('is-valid');
    elemento.classList.add('is-invalid');

    const feedback = elemento.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        feedback.textContent = mensaje;
    }
}

// Marcar campo como válido
function marcarValido(elemento) {
    elemento.classList.remove('is-invalid');
    elemento.classList.add('is-valid');
}

// Manejar envío del formulario
function manejarSubmitFormulario(e) {
    if (!validarFormulario()) {
        e.preventDefault();
        return;
    }

    // Si pasa validación, el formulario se enviará normalmente (POST)
    // No necesitamos prevenir el comportamiento por defecto
}

// Eliminar película
function eliminarPelicula(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta película?')) {
        return;
    }

    // Crear formulario POST para eliminar
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = `/peliculas/${id}/eliminar`;

    // Agregar token CSRF (podría necesitarse en producción)
    const csrfInput = document.createElement('input');
    csrfInput.type = 'hidden';
    csrfInput.name = '_csrf';
    csrfInput.value = document.querySelector('meta[name="csrf-token"]')?.content || '';
    form.appendChild(csrfInput);

    document.body.appendChild(form);
    form.submit();
}