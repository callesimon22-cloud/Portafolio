// ========== ELEMENTOS DE LA PÁGINA ==========
const formulario = document.getElementById('formulario-registro');
const tablaBody = document.querySelector('#tabla-estudiantes tbody');

const inputNombre = document.getElementById('nombre');
const inputEmail = document.getElementById('email');
const inputFecha = document.getElementById('fecha-nacimiento');
const inputCurso = document.getElementById('curso');
const radiosGenero = document.querySelectorAll('input[name="genero"]');

const estilo = {
    confirmButtonColor: '#6366f1',
    background: '#1e293b',
    color: '#f1f5f9'
};

function alertaError(titulo, texto, campo) {
    Swal.fire({
        icon: 'warning',
        title: titulo,
        text: texto,
        confirmButtonText: 'Entendido',
        ...estilo
    }).then(() => {
        if (campo) campo.focus();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    mostrarEstudiantes();
    iniciarCarrusel();
    iniciarReveal();
});

// ========== GUARDAR UN REGISTRO ==========
formulario.addEventListener('submit', function (evento) {
    evento.preventDefault();

    const nombre = inputNombre.value.trim();
    const email = inputEmail.value.trim();
    const fecha = inputFecha.value;
    const genero = document.querySelector('input[name="genero"]:checked');
    const curso = inputCurso.value;

    const estudiantes = JSON.parse(localStorage.getItem('estudiantes')) || [];

    if (!nombre) {
        return alertaError('Falta el nombre', 'Escribe tu nombre completo.', inputNombre);
    }
    if (nombre.length < 3) {
        return alertaError('Nombre muy corto', 'Debe tener al menos 3 letras.', inputNombre);
    }
    if (!email) {
        return alertaError('Falta el correo', 'Escribe tu correo electrónico.', inputEmail);
    }
    if (!email.includes('@') || !email.includes('.')) {
        return alertaError('Correo no válido', 'Revisa que tenga el formato correo@ejemplo.com', inputEmail);
    }
    if (estudiantes.some(est => est.email === email)) {
        return alertaError('Correo ya registrado', 'Ya existe un estudiante con ese correo.', inputEmail);
    }
    if (!fecha) {
        return alertaError('Falta la fecha', 'Selecciona tu fecha de nacimiento.', inputFecha);
    }
    if (new Date(fecha) > new Date()) {
        return alertaError('Fecha no válida', 'La fecha de nacimiento no puede ser futura.', inputFecha);
    }
    if (!genero) {
        return alertaError('Falta el género', 'Selecciona una de las opciones.', radiosGenero[0]);
    }
    if (!curso) {
        return alertaError('Falta el curso', 'Selecciona un curso de la lista.', inputCurso);
    }

    const nuevoEstudiante = {
        id: Date.now().toString().slice(-4),
        nombre: nombre,
        email: email,
        fecha: fecha,
        genero: genero.value,
        curso: curso,
        estado: 'Activo'
    };

    estudiantes.push(nuevoEstudiante);
    localStorage.setItem('estudiantes', JSON.stringify(estudiantes));

    formulario.reset();
    mostrarEstudiantes();

    Swal.fire({
        icon: 'success',
        title: '¡Registro guardado!',
        text: nombre + ' fue agregado a la lista.',
        timer: 2000,
        showConfirmButton: false,
        ...estilo
    });
});

// ========== DIBUJAR LA TABLA ==========
function mostrarEstudiantes() {
    tablaBody.innerHTML = '';
    const estudiantes = JSON.parse(localStorage.getItem('estudiantes')) || [];

    estudiantes.forEach(est => {
        const fila = document.createElement('tr');

        [est.id, est.nombre, est.email, est.curso, est.estado].forEach(valor => {
            const celda = document.createElement('td');
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        const celdaAccion = document.createElement('td');
        const btnEliminar = document.createElement('button');
        btnEliminar.type = 'button';
        btnEliminar.textContent = 'Eliminar';
        btnEliminar.classList.add('btn-eliminar');
        btnEliminar.addEventListener('click', () => eliminarEstudiante(est.id));
        celdaAccion.appendChild(btnEliminar);
        fila.appendChild(celdaAccion);

        tablaBody.appendChild(fila);
    });
}

// ========== ELIMINAR UN REGISTRO ==========
function eliminarEstudiante(id) {
    Swal.fire({
        icon: 'question',
        title: '¿Eliminar registro?',
        text: 'Esta acción no se puede deshacer.',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
        ...estilo
    }).then(resultado => {
        if (!resultado.isConfirmed) return;

        let estudiantes = JSON.parse(localStorage.getItem('estudiantes')) || [];
        estudiantes = estudiantes.filter(est => est.id !== id);
        localStorage.setItem('estudiantes', JSON.stringify(estudiantes));

        mostrarEstudiantes();

        Swal.fire({
            icon: 'success',
            title: 'Registro eliminado',
            timer: 1500,
            showConfirmButton: false,
            ...estilo
        });
    });
}

// ========== MENÚ HAMBURGUESA ==========
const btnMenu = document.getElementById('btn-menu');
const menu = document.getElementById('menu-principal');

btnMenu.addEventListener('click', () => menu.classList.toggle('abierto'));

menu.addEventListener('click', e => {
    if (e.target.tagName === 'A') menu.classList.remove('abierto');
});

// ========== PANTALLA DE BIENVENIDA ==========
const bienvenida = document.getElementById('bienvenida');
const btnEntrar = document.getElementById('btn-entrar');

btnEntrar.addEventListener('click', () => {
    bienvenida.classList.add('saliendo');
    document.body.classList.remove('bloqueado');
    setTimeout(() => bienvenida.remove(), 600);
});

// ========== CARRUSEL DEL HERO ==========
function iniciarCarrusel() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let actual = 0;
    let intervalo;

    function mostrarSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));

        slides[index].classList.add('active');
        dots[index].classList.add('active');
        actual = index;
    }

    function siguiente() {
        const nuevo = (actual + 1) % slides.length;
        mostrarSlide(nuevo);
    }

    function iniciarAutoplay() {
        intervalo = setInterval(siguiente, 3000);
    }

    function detenerAutoplay() {
        clearInterval(intervalo);
    }

    // Clic en los puntos
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            detenerAutoplay();
            mostrarSlide(Number(dot.dataset.index));
            iniciarAutoplay();
        });
    });

    // Clic directo en la imagen también cambia
    slides.forEach((slide, index) => {
        slide.addEventListener('click', () => {
            detenerAutoplay();
            mostrarSlide(index);
            iniciarAutoplay();
        });
    });

    iniciarAutoplay();
}

// ========== REVEAL AL HACER SCROLL ==========
function iniciarReveal() {
    const elementos = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.15
    });

    elementos.forEach(el => observer.observe(el));
}