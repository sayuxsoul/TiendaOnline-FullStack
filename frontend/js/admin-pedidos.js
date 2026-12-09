document.addEventListener('DOMContentLoaded', () => {
  const contenedorPedidos = document.getElementById('admin-orders-container');
  const contadorPedidos = document.getElementById('admin-orders-count');
  const filtroEstado = document.getElementById('filter-status');

  // Verifica que la página tenga los elementos necesarios.
  if (!contenedorPedidos || !contadorPedidos || !filtroEstado) {
    console.error('No se encontraron los elementos de administración de pedidos.');
    return;
  }

  // Muestra la navegación principal de la tienda.
  if (typeof renderizarNavbar === 'function') {
    renderizarNavbar('admin-pedidos');
  }

  // Convierte el estado del pedido en una etiqueta visual.
  function obtenerClaseEstado(estado) {
    const estados = {
      pendiente: 'pending',
      enviado: 'shipped',
      entregado: 'delivered'
    };

    return estados[estado?.toLowerCase()] || 'pending';
  }

  // Escapa texto para evitar insertar contenido HTML inesperado.
  function escaparTexto(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, caracter => {
      const entidades = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };

      return entidades[caracter];
    });
  }

  // Muestra el mensaje cuando todavía no existen pedidos.
  function mostrarPedidosVacios() {
    contenedorPedidos.innerHTML = `
      <div class="orders-empty">
        <h3>No hay pedidos para mostrar</h3>
        <p>Cuando los clientes realicen compras, aparecerán aquí.</p>
      </div>
    `;
  }

  // Actualiza el contador de pedidos mostrados.
  function actualizarContador(pedidos) {
    contadorPedidos.textContent =
      `${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'}`;
  }

  // Renderiza los pedidos recibidos desde el backend.
  function renderizarPedidos(pedidos) {
    actualizarContador(pedidos);

    if (pedidos.length === 0) {
      mostrarPedidosVacios();
      return;
    }

    contenedorPedidos.innerHTML = pedidos.map(pedido => {
      const estado = String(pedido.estado || 'pendiente').toLowerCase();

      return `
        <article class="order-card">
          <div class="order-card-header">
            <div>
              <h3>Pedido #${escaparTexto(pedido._id || pedido.id)}</h3>
              <p>${escaparTexto(pedido.usuario?.nombre || 'Cliente')}</p>
            </div>
            <span class="order-status ${obtenerClaseEstado(estado)}">
              ${escaparTexto(estado)}
            </span>
          </div>
          <p>Total: ${Number(pedido.total || 0).toLocaleString('es-DO', {
            style: 'currency',
            currency: 'DOP'
          })}</p>
          <label for="estado-${escaparTexto(pedido._id || pedido.id)}">
            Cambiar estado:
          </label>
          <select
            id="estado-${escaparTexto(pedido._id || pedido.id)}"
            class="order-status-select"
            data-order-id="${escaparTexto(pedido._id || pedido.id)}"
          >
            <option value="pendiente" ${estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
            <option value="enviado" ${estado === 'enviado' ? 'selected' : ''}>Enviado</option>
            <option value="entregado" ${estado === 'entregado' ? 'selected' : ''}>Entregado</option>
          </select>
        </article>
      `;
    }).join('');
  }

  // Filtra los pedidos por el estado seleccionado.
  filtroEstado.addEventListener('change', () => {
    const estadoSeleccionado = filtroEstado.value;

    if (estadoSeleccionado !== 'todos') {
      mostrarPedidosVacios();
    } else {
      mostrarPedidosVacios();
    }
  });

  // Todavía no se consultan pedidos porque falta implementar
  // el controlador y las rutas correspondientes en el backend.
  actualizarContador([]);
  mostrarPedidosVacios();
});