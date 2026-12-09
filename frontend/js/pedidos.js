```javascript
// Espera a que el documento HTML esté completamente cargado.
document.addEventListener('DOMContentLoaded', () => {

  // Obtiene los elementos donde se mostrarán los pedidos.
  const contenedorPedidos = document.getElementById('orders-container');
  const contadorPedidos = document.getElementById('orders-count');

  // Genera la barra de navegación utilizando las funciones compartidas.
  if (typeof renderizarNavbar === 'function') {
    renderizarNavbar('pedidos');
  }

  // Muestra el mensaje correspondiente cuando el cliente no tiene pedidos.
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

  // Convierte una fecha en un formato más fácil de leer.
  function formatearFecha(fecha) {
    const fechaPedido = new Date(fecha);

    // Evita mostrar una fecha incorrecta si el valor no es válido.
    if (Number.isNaN(fechaPedido.getTime())) {
      return 'Fecha no disponible';
    }

    return fechaPedido.toLocaleDateString('es-DO', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  // Convierte el estado del pedido en una etiqueta visual.
  function obtenerClaseEstado(estado) {
    const clases = {
      pendiente: 'status-pending',
      enviado: 'status-shipped',
      entregado: 'status-delivered'
    };

    return clases[estado] || 'status-pending';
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

  // Formatea el precio para mostrarlo en pesos dominicanos.
  function formatearPrecio(precio) {
    const cantidad = Number(precio) || 0;

    return `RD$ ${cantidad.toLocaleString('es-DO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  // Construye la tarjeta visual de cada pedido.
  function crearTarjetaPedido(pedido) {
    const estado = String(pedido.estado || 'pendiente').toLowerCase();

    // Prepara la lista de productos incluidos en el pedido.
    const productos = Array.isArray(pedido.items)
      ? pedido.items.map(item => `
          <div class="order-product">
            <span>${escaparTexto(item.nombre)}</span>
            <span>
              ${Number(item.cantidad) || 0} x ${formatearPrecio(item.precio)}
            </span>
          </div>
        `).join('')
      : '';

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
          ${productos}
        </div>

        <div class="order-card-footer">
          <span>Total del pedido</span>
          <strong>${formatearPrecio(pedido.total)}</strong>
        </div>

      </article>
    `;
  }

  // Muestra todos los pedidos recibidos desde el backend.
  function renderizarPedidos(pedidos) {
    if (!Array.isArray(pedidos) || pedidos.length === 0) {
      mostrarPedidosVacios();
      return;
    }

    // Actualiza el contador de pedidos.
    contadorPedidos.textContent =
      `${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'}`;

    // Genera las tarjetas y las inserta en el contenedor.
    contenedorPedidos.innerHTML = pedidos
      .map(crearTarjetaPedido)
      .join('');
  }

  // Por ahora no se consultan pedidos porque falta conectar
  // el endpoint correspondiente en el backend.
  mostrarPedidosVacios();

});
```