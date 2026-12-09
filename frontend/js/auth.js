const API_URL = 'http://localhost:3000'

// Rutas relativas: sirven tanto desde index.html como desde /pages
const enPages = window.location.pathname.includes('/pages/')
const RUTA_LOGIN = enPages ? 'login.html' : 'pages/login.html'
const RUTA_INICIO = enPages ? '../index.html' : 'index.html'

function guardarSesion(token, usuario) {
    localStorage.setItem('token', token)
    localStorage.setItem('usuario', JSON.stringify(usuario))
}

function getToken() {
    return localStorage.getItem('token')
}

function getUsuario() {
    const data = localStorage.getItem('usuario')
    return data ? JSON.parse(data) : null
}

function cerrarSesion() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    window.location.href = RUTA_LOGIN
}

// fetch que agrega el token solo. Si el servidor responde 401, cierra la sesión.
// Amicol y Ángel lo pueden usar para las rutas protegidas:
//   const res = await authFetch('/productos', { method: 'POST', body: JSON.stringify(datos) })
async function authFetch(ruta, opciones = {}) {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers: {
            'Content-Type': 'application/json',
            ...(opciones.headers || {}),
            Authorization: `Bearer ${getToken()}`
        }
    })
    if (respuesta.status === 401) cerrarSesion()
    return respuesta
}

// Úsala al inicio de las páginas privadas.
// protegerPagina() -> exige estar logueado | protegerPagina('admin') -> exige ser admin
function protegerPagina(rolRequerido) {
    const usuario = getUsuario()
    if (!getToken() || !usuario) {
        window.location.href = RUTA_LOGIN
        return
    }
    if (rolRequerido && usuario.rol !== rolRequerido) {
        alert('No tienes permiso para ver esta página')
        window.location.href = RUTA_INICIO
    }
}

async function registrarUsuario(nombre, email, password) {
    const res = await fetch(`${API_URL}/auth/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, password })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.mensaje)
    guardarSesion(data.token, data.usuario)
    return data
}

async function iniciarSesion(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.mensaje)
    guardarSesion(data.token, data.usuario)
    return data
}