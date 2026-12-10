
const TIENDA_API_URL = typeof API_URL !== 'undefined'
  ? API_URL
  : 'http://localhost:3000';

/**
 * Devuelve un SVG inline en formato Data URI como imagen de respaldo.
 */
function crearImagenPlaceholderSvg() {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">',
    '<rect width="400" height="300" fill="#f1f5f9"/>',
    '<rect x="145" y="88" width="110" height="84" rx="10" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="3"/>',
    '<circle cx="176" cy="116" r="10" fill="#94a3b8"/>',
    '<path d="M155 162l28-28 22 20 16-14 24 22H155z" fill="#94a3b8"/>',
    '<text x="200" y="206" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="600" fill="#64748b">Sin imagen disponible</text>',
    '</svg>'
  ].join('');

  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

/**
 * Resuelve la URL absoluta de la imagen del producto o devuelve el placeholder.
 */
function obtenerImagenUrl(imagen) {
  if (!imagen || typeof imagen !== 'string' || !imagen.trim()) {
    return crearImagenPlaceholderSvg();
  }

  const limpia = imagen.trim();

  if (
    limpia.startsWith('http://') ||
    limpia.startsWith('https://') ||
    limpia.startsWith('data:')
  ) {
    return limpia;
  }

  return `${TIENDA_API_URL}/${limpia.replace(/^\/+/, '')}`;
}

/**
 * Formatea un valor numérico como moneda dominicana.
 */
function formatearPrecio(precio) {
  const numero = Number(precio);
  const valor = Number.isFinite(numero) ? numero : 0;

  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP'
  }).format(valor);
}

/**
 * Escapa caracteres especiales HTML para prevenir XSS.
 */
function escaparHtml(texto) {
  if (texto === null || texto === undefined) {
    return '';
  }

  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Lee el token JWT almacenado en localStorage.
 */
function obtenerToken() {
  try {
    const token = typeof getToken === 'function'
      ? getToken()
      : localStorage.getItem('token');

    return token && token.trim() ? token : null;
  } catch (_err) {
    return null;
  }
}

/**
 * Lee y parsea de forma segura el usuario almacenado.
 */
function obtenerUsuario() {
  try {
    if (typeof getUsuario === 'function') {
      const parsed = getUsuario();
      return parsed && typeof parsed === 'object' ? parsed : null;
    }

    const raw = localStorage.getItem('usuario');

    if (!raw) return null;

    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (_err) {
    return null;
  }
}

/**
 * Determina el prefijo de ruta según la ubicación de la página.
 */
function obtenerPrefijoRuta() {
  const pathname = (window.location && window.location.pathname) || '';
  return pathname.includes('/pages/') ? '../' : '';
}

/**
 * Cierra la sesión actual limpiando token y usuario.
 */
function manejarCerrarSesion() {
  if (typeof cerrarSesion === 'function') {
    cerrarSesion();
    return;
  }

  try {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  } catch (_err) {
    // Ignorar errores de almacenamiento.
  }

  const base = obtenerPrefijoRuta();
  const pathname = (window.location && window.location.pathname) || '';

  if (pathname.includes('admin-productos.html')) {
    window.location.href = `${base}index.html`;
    return;
  }

  const contenedor = document.getElementById('navbar-container');
  const paginaActiva = contenedor
    ? contenedor.getAttribute('data-pagina-activa') || 'catalogo'
    : 'catalogo';

  renderizarNavbar(paginaActiva);
  mostrarToast('Sesión cerrada correctamente.', 'info');
}

/**
 * Obtiene el arreglo del carrito desde localStorage.
 */
function obtenerCarrito() {
  try {
    const raw = localStorage.getItem('carrito');

    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_err) {
    return [];
  }
}

/**
 * Guarda el carrito y actualiza el contador del menú.
 */
function guardarCarrito(carrito) {
  try {
    localStorage.setItem(
      'carrito',
      JSON.stringify(Array.isArray(carrito) ? carrito : [])
    );
  } catch (_err) {
    mostrarToast('No se pudo guardar el carrito en el navegador.', 'error');
  }

  actualizarBadgeCarrito();
}

/**
 * Cuenta el total de unidades en el carrito.
 */
function contarItemsCarrito() {
  const carrito = obtenerCarrito();

  return carrito.reduce((total, item) => {
    const qty = Number(item && item.cantidad);
    return total + (Number.isFinite(qty) && qty > 0 ? qty : 0);
  }, 0);
}

/**
 * Actualiza el contador visual del carrito.
 */
function actualizarBadgeCarrito() {
  const badge = document.getElementById('carrito-badge');

  if (!badge) return;

  const total = contarItemsCarrito();

  badge.textContent = String(total);
  badge.classList.toggle('is-empty', total === 0);
}

/**
 * Agrega un producto al carrito validando su disponibilidad.
 */
function agregarAlCarrito(producto, cantidad = 1) {
  if (!producto || !(producto._id || producto.id)) {
    mostrarToast('No se pudo identificar el producto seleccionado.', 'error');
    return false;
  }

  const stockDisponible = Number(producto.stock);
  const stock = Number.isFinite(stockDisponible)
    ? Math.max(0, Math.floor(stockDisponible))
    : 0;

  if (stock <= 0) {
    mostrarToast(`"${producto.nombre || 'Este producto'}" está agotado.`, 'warning');
    return false;
  }

  const cantidadSolicitada = Math.max(1, Math.floor(Number(cantidad) || 1));
  const productoId = String(producto._id || producto.id);
  const carrito = obtenerCarrito();

  const indice = carrito.findIndex(
    (item) => String(item.producto) === productoId
  );

  const cantidadActual = indice >= 0
    ? Math.max(0, Math.floor(Number(carrito[indice].cantidad) || 0))
    : 0;

  if (cantidadActual + cantidadSolicitada > stock) {
    const restantes = Math.max(0, stock - cantidadActual);

    const mensaje = restantes > 0
      ? `Solo puedes agregar ${restantes} unidad(es) más de "${producto.nombre}" (stock: ${stock}).`
      : `Ya tienes el máximo disponible (${stock}) de "${producto.nombre}" en tu carrito.`;

    mostrarToast(mensaje, 'warning');
    return false;
  }

  if (indice >= 0) {
    carrito[indice].cantidad = cantidadActual + cantidadSolicitada;
    carrito[indice].stock = stock;
    carrito[indice].precio = Number(producto.precio) || 0;
    carrito[indice].nombre = producto.nombre || carrito[indice].nombre;
    carrito[indice].imagen = producto.imagen || carrito[indice].imagen || '';
  } else {
    carrito.push({
      producto: productoId,
      nombre: producto.nombre || 'Producto',
      precio: Number(producto.precio) || 0,
      imagen: producto.imagen || '',
      cantidad: cantidadSolicitada,
      stock
    });
  }

  guardarCarrito(carrito);

  mostrarToast(
    cantidadSolicitada > 1
      ? `Se agregaron ${cantidadSolicitada} unidades de "${producto.nombre}" al carrito.`
      : `"${producto.nombre}" se agregó al carrito.`,
    'success'
  );

  return true;
}

/**
 * Muestra una notificación tipo toast.
 */
function mostrarToast(mensaje, tipo = 'info') {
  let contenedor = document.getElementById('toast-container');

  if (!contenedor) {
    contenedor = document.createElement('div');
    contenedor.id = 'toast-container';
    contenedor.setAttribute('aria-live', 'polite');
    contenedor.setAttribute('aria-atomic', 'true');
    document.body.appendChild(contenedor);
  }

  const tipoNormalizado = tipo === 'danger' ? 'error' : tipo;
  const clasesValidas = ['info', 'success', 'warning', 'error'];
  const claseTipo = clasesValidas.includes(tipoNormalizado)
    ? tipoNormalizado
    : 'info';

  const toast = document.createElement('div');
  toast.className = `toast toast-${claseTipo}`;
  toast.setAttribute('role', 'status');

  toast.innerHTML = `
    <span>${escaparHtml(mensaje)}</span>
    <button type="button" class="toast-close" aria-label="Cerrar notificación">&times;</button>
  `;

  const cerrarToast = () => {
    if (!toast.parentNode) return;

    toast.classList.add('is-hiding');

    window.setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 200);
  };

  const btnCerrar = toast.querySelector('.toast-close');

  if (btnCerrar) {
    btnCerrar.addEventListener('click', cerrarToast);
  }

  contenedor.appendChild(toast);
  window.setTimeout(cerrarToast, 3500);
}

/**
 * Renderiza la barra de navegación principal.
 */
function renderizarNavbar(paginaActiva = 'catalogo') {
  const contenedor = document.getElementById('navbar-container');

  if (!contenedor) return;

  contenedor.setAttribute('data-pagina-activa', paginaActiva);

  const base = obtenerPrefijoRuta();
  const usuario = obtenerUsuario();
  const token = obtenerToken();

  const estaLogueado = Boolean(token && usuario);
  const esAdmin = Boolean(estaLogueado && usuario.rol === 'admin');
  const esCliente = Boolean(estaLogueado && usuario.rol === 'cliente');

  const totalItems = contarItemsCarrito();

  // Direcciones de las páginas.
  const hrefCatalogo = `${base}index.html`;
  const hrefCarrito = `${base}pages/carrito.html`;
  const hrefMisPedidos = `${base}pages/mis-pedidos.html`;
  const hrefAdmin = `${base}pages/admin-productos.html`;
  const hrefAdminPedidos = `${base}pages/admin-pedidos.html`;
  const hrefLogin = `${base}pages/login.html`;
  const hrefRegistro = `${base}pages/register.html`;

  // Enlace de administración de productos.
  const enlaceAdminHtml = esAdmin
    ? `<a href="${hrefAdmin}" class="nav-link ${paginaActiva === 'admin-productos' ? 'active' : ''}">Admin Productos</a>`
    : '';

  // Enlace para administrar todos los pedidos.
  const enlaceAdminPedidosHtml = esAdmin
    ? `<a href="${hrefAdminPedidos}" class="nav-link ${paginaActiva === 'admin-pedidos' ? 'active' : ''}">Admin Pedidos</a>`
    : '';

  // Enlace del historial, visible únicamente para clientes autenticados.
  const enlaceMisPedidosHtml = esCliente
    ? `<a href="${hrefMisPedidos}" class="nav-link ${paginaActiva === 'pedidos' ? 'active' : ''}">Mis pedidos</a>`
    : '';

  let seccionUsuarioHtml = '';

  if (estaLogueado) {
    const nombreUsuario = escaparHtml(usuario.nombre || usuario.email || 'Usuario');
    const rolTexto = esAdmin ? 'Admin' : 'Cliente';
    const rolClase = esAdmin ? 'role-badge--admin' : 'role-badge--cliente';

    seccionUsuarioHtml = `
      <div class="user-pill" title="Sesión activa">
        <span class="user-name">${nombreUsuario}</span>
        <span class="role-badge ${rolClase}">${rolTexto}</span>
      </div>
      <button type="button" id="btn-cerrar-sesion" class="btn btn-secondary btn-sm">Cerrar sesión</button>
    `;
  } else {
    seccionUsuarioHtml = `
      <a href="${hrefLogin}" class="btn btn-outline btn-sm">Iniciar sesión</a>
      <a href="${hrefRegistro}" class="btn btn-primary btn-sm">Registrarse</a>
    `;
  }

  // Construye el menú completo.
  contenedor.innerHTML = `
    <nav class="navbar" aria-label="Navegación principal">
      <div class="container navbar-inner">

        <a href="${hrefCatalogo}" class="brand">
          <span class="brand-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
          </span>
          <span>Tienda Online</span>
        </a>

        <div class="nav-links">
          <a href="${hrefCatalogo}" class="nav-link ${paginaActiva === 'catalogo' ? 'active' : ''}">Catálogo</a>
          ${enlaceMisPedidosHtml}
          ${enlaceAdminHtml}
          ${enlaceAdminPedidosHtml}
        </div>

        <div class="navbar-actions">
          <a href="${hrefCarrito}" class="cart-link" aria-label="Ir al carrito de compras">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span>Carrito</span>
            <span id="carrito-badge" class="cart-badge ${totalItems === 0 ? 'is-empty' : ''}">${totalItems}</span>
          </a>

          ${seccionUsuarioHtml}
        </div>

      </div>
    </nav>
  `;

  // Configura el botón para cerrar sesión.
  const btnLogout = document.getElementById('btn-cerrar-sesion');

  if (btnLogout) {
    btnLogout.addEventListener('click', manejarCerrarSesion);
  }
}

/**
 * Inicializa la barra de navegación cuando el documento está listo.
 */
function inicializarNavbar() {
  const contenedor = document.getElementById('navbar-container');

  if (!contenedor) return;

  const paginaActiva = contenedor.getAttribute('data-pagina-activa') || 'catalogo';

  renderizarNavbar(paginaActiva);
}

// Ejecuta la inicialización incluso si config.js se carga después del DOM.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarNavbar);
} else {
  inicializarNavbar();
}
