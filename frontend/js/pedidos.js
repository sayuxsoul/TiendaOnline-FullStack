// Espera a que el documento HTML esté completamente cargado.
document.addEventListener('DOMContentLoaded', () => {

  // Obtiene los elementos donde se mostrarán los pedidos.
  const contenedorPedidos = document.getElementById('orders-container');
  const contadorPedidos = document.getElementById('orders-count');

  // Comprueba que los elementos necesarios existan en el HTML.
  if (!contenedorPedidos || !contadorPedidos) {
    console.error('No se encontraron los elementos del historial de pedidos.');
    return;
  }

  // Genera la barra de navegación de la tienda.
  if (typeof renderizarNavbar === 'function') {
    renderizarNavbar('pedidos');
  }

  // Convierte una fecha en un formato fácil de leer.
  function formatearFecha(fecha) {
    const fechaPedido = new Date(fecha);

    // Evita mostrar una fecha incorrecta.
    if (Number.isNaN(fechaPedido.getTime())) {
      return 'Fecha no disponible';
    }

    return fechaPedido.toLocaleDateString('es-DO', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  // Escapa los textos para evitar insertar contenido HTML no confiable.
  function escaparTexto(texto) {
    if (typeof escaparHtml === 'function') {
      return escaparHtml(String(texto ?? ''));
    }

    return String(texto ?? '').replace(/[&<>"']/g, caracter => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[caracter]);
  }

  // Formatea los precios utilizando pesos dominicanos.
  function formatearPrecio(precio) {
    const cantidad = Number(precio) || 0;

    return `RD$ ${cantidad.toLocaleString('es-DO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  // Asigna una clase CSS según el estado actual del pedido.
  function obtenerClaseEstado(estado) {
    const clases = {
      pendiente: 'status-pending',
      enviado: 'status-shipped',
      entregado: 'status-delivered'
    };

    return clases[estado] || 'status-pending';
  }

  // Construye la lista de productos que contiene cada pedido.
  function crearListaProductos(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return '<p>No hay productos registrados en este pedido.</p>';
    }

    return items.map(item => `
      <div class="order-product">
        <span>${escaparTexto(item.nombre)}</span>
        <span>
          ${Number(item.cantidad) || 0} x ${formatearPrecio(item.precio)}
        </span>
      </div>
    `).join('');
  }

  // Construye la tarjeta visual de un pedido.
  function crearTarjetaPedido(pedido) {
    const estado = String(pedido.estado || 'pendiente').toLowerCase();

    return `
      <article class="order-card">

        <div class="order-card-header">
          <div>
            <h3>Pedido #${escaparTexto(pedido._id || pedido.id || '')}</h3>
            <p>Fecha: ${formatearFecha(pedido.fecha)}</p>
          </div>

          <span class="order-status ${obtenerClaseEstado(estado)}">
            ${escaparTexto(estado)}
          </span>
        </div>

        <div class="order-products">
          ${crearListaProductos(pedido.items)}
        </div>

        <div class="order-card-footer">
          <span>Total del pedido</span>
          <strong>${formatearPrecio(pedido.total)}</strong>
        </div>

      </article>
    `;
  }

  // Muestra el mensaje cuando el cliente todavía no tiene pedidos.
  function mostrarPedidosVacios() {
    contadorPedidos.textContent = '0 pedidos';

    contenedorPedidos.innerHTML = `
      <div class="orders-empty">
        <h3>Aún no tienes pedidos</h3>
        <p>Cuando realices una compra, aparecerá aquí.</p>

        <a href="../index.html" class="btn-primary">
          Explorar productos
        </a>
      </div>
    `;
  }

  // Muestra los pedidos recibidos desde el backend.
  function renderizarPedidos(pedidos) {
    if (!Array.isArray(pedidos) || pedidos.length === 0) {
      mostrarPedidosVacios();
      return;
    }

    // Actualiza el contador según la cantidad de pedidos.
    contadorPedidos.textContent =
      `${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'}`;

    // Genera e inserta todas las tarjetas de pedidos.
    contenedorPedidos.innerHTML = pedidos
      .map(crearTarjetaPedido)
      .join('');
  }

  // Todavía no se consultan pedidos porque falta el endpoint del backend.
  // Cuando esté disponible, conectaremos aquí la petición a la API.
  mostrarPedidosVacios();

});
