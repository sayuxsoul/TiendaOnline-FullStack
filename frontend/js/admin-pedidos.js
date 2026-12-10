
document.addEventListener('DOMContentLoaded', () => {
  const contenedorPedidos = document.getElementById('admin-orders-container');
  const contadorPedidos = document.getElementById('admin-orders-count');
  const filtroEstado = document.getElementById('filter-status');

  // Comprueba que los elementos necesarios existan.
  if (!contenedorPedidos || !contadorPedidos || !filtroEstado) {
    console.error('No se encontraron los elementos de administración.');
    return;
  }

  // Protege la página para que solamente accedan los administradores.
  if (typeof protegerPagina === 'function') {
    protegerPagina('admin');
  }

  // Comprueba que estén disponibles las funciones de autenticación.
  if (typeof authFetch !== 'function') {
    contenedorPedidos.textContent = 'No se pudo iniciar la autenticación.';
    return;
  }

  // Muestra la navegación principal.
  if (typeof renderizarNavbar === 'function') {
    renderizarNavbar('admin-pedidos');
  }

  // Guarda los pedidos recibidos para aplicar filtros sin consultar otra vez.
  let pedidosOriginales = [];

  // Convierte los estados en clases para aplicar sus estilos.
  function obtenerClaseEstado(estado) {
    const estados = {
      pendiente: 'pending',
      enviado: 'shipped',
      entregado: 'delivered'
    };

    return estados[String(estado).toLowerCase()] || 'pending';
  }

  // Convierte los estados internos en etiquetas legibles.
  function formatearEstado(estado) {
    const estados = {
      pendiente: 'Pendiente',
      enviado: 'Enviado',
      entregado: 'Entregado'
    };

    return estados[String(estado).toLowerCase()] || 'Pendiente';
  }

  // Evita insertar contenido HTML procedente de la API directamente.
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

  // Da formato de moneda dominicana a los totales y precios.
  function formatearPrecio(valor) {
    const numero = Number(valor || 0);

    return numero.toLocaleString('es-DO', {
      style: 'currency',
      currency: 'DOP'
    });
  }

  // Da formato a la fecha de creación del pedido.
  function formatearFecha(fecha) {
    if (!fecha) return 'Fecha no disponible';

    const fechaPedido = new Date(fecha);

    if (Number.isNaN(fechaPedido.getTime())) {
      return 'Fecha no disponible';
    }

    return fechaPedido.toLocaleString('es-DO');
  }

  // Muestra una notificación personalizada en el centro de la pantalla.
  function mostrarMensaje(mensaje, tipo = 'success') {
    const anterior = document.getElementById('admin-notification');

    if (anterior) {
      anterior.remove();
    }

    const esError = tipo === 'error';
    const notificacion = document.createElement('div');

    notificacion.id = 'admin-notification';

    notificacion.innerHTML = `
      <div class="admin-notification-card">
        <div class="admin-notification-icon ${esError ? 'error' : 'success'}">
          ${esError ? '!' : '✓'}
        </div>

        <h3>${esError ? 'Ocurrió un problema' : '¡Pedido actualizado!'}</h3>

        <p>${escaparTexto(mensaje)}</p>
      </div>
    `;

    // Configura el fondo que cubre la pantalla.
    Object.assign(notificacion.style, {
      position: 'fixed',
      inset: '0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(15, 23, 42, 0.35)',
      backdropFilter: 'blur(3px)',
      zIndex: '99999',
      opacity: '0',
      transition: 'opacity 0.25s ease',
      padding: '20px'
    });

    const tarjeta = notificacion.querySelector('.admin-notification-card');

    // Estilos de la tarjeta central.
    Object.assign(tarjeta.style, {
      background: '#ffffff',
      width: '100%',
      maxWidth: '380px',
      padding: '32px 25px',
      borderRadius: '18px',
      textAlign: 'center',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.18)',
      fontFamily: 'Arial, sans-serif',
      transform: 'translateY(15px)',
      transition: 'transform 0.25s ease'
    });

    const icono = tarjeta.querySelector('.admin-notification-icon');

    // Cambia el color del icono según el resultado.
    Object.assign(icono.style, {
      width: '65px',
      height: '65px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 18px',
      fontSize: '35px',
      fontWeight: 'bold',
      color: esError ? '#dc2626' : '#16a34a',
      background: esError ? '#fee2e2' : '#dcfce7'
    });

    Object.assign(tarjeta.querySelector('h3').style, {
      color: '#1e293b',
      fontSize: '21px',
      margin: '0 0 10px'
    });

    Object.assign(tarjeta.querySelector('p').style, {
      color: '#64748b',
      fontSize: '14px',
      lineHeight: '1.6',
      margin: '0'
    });

    document.body.appendChild(notificacion);

    // Activa la animación de entrada.
    requestAnimationFrame(() => {
      notificacion.style.opacity = '1';
      tarjeta.style.transform = 'translateY(0)';
    });

    // Permite cerrar la notificación al hacer clic en el fondo.
    notificacion.addEventListener('click', event => {
      if (event.target === notificacion) {
        notificacion.remove();
      }
    });

    // Cierra automáticamente después de 2.5 segundos.
    window.setTimeout(() => {
      if (!document.body.contains(notificacion)) return;

      notificacion.style.opacity = '0';
      tarjeta.style.transform = 'translateY(15px)';

      window.setTimeout(() => {
        notificacion.remove();
      }, 250);
    }, 2500);
  }

  // Actualiza el contador según los pedidos que se muestran.
  function actualizarContador(pedidos) {
    contadorPedidos.textContent =
      `${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'}`;
  }

  // Muestra el mensaje correspondiente cuando no hay resultados.
  function mostrarPedidosVacios() {
    contenedorPedidos.innerHTML = `
      <div class="orders-empty">
        <h3>No hay pedidos para mostrar</h3>
        <p>No se encontraron pedidos con el estado seleccionado.</p>
      </div>
    `;
  }

  // Construye el contenido de cada pedido.
  function renderizarPedidos(pedidos) {
    actualizarContador(pedidos);

    if (pedidos.length === 0) {
      mostrarPedidosVacios();
      return;
    }

    contenedorPedidos.innerHTML = pedidos.map(pedido => {
      const id = pedido._id || pedido.id;
      const estado = String(pedido.estado || 'pendiente').toLowerCase();
      const cliente = pedido.usuario || {};
      const productos = Array.isArray(pedido.items) ? pedido.items : [];

      const productosHtml = productos.map(item => `
        <li>
          ${escaparTexto(item.nombre || 'Producto')}
          — ${Number(item.cantidad || 0)} unidad(es)
          — ${formatearPrecio(item.precio)}
        </li>
      `).join('');

      return `
        <article class="order-card">
          <div class="order-card-header">
            <div>
              <h3>Pedido #${escaparTexto(id)}</h3>
              <p>Cliente: ${escaparTexto(cliente.nombre || 'No disponible')}</p>
              <p>Correo: ${escaparTexto(cliente.email || 'No disponible')}</p>
              <p>Fecha: ${escaparTexto(formatearFecha(pedido.fecha))}</p>
            </div>

            <span class="order-status ${obtenerClaseEstado(estado)}">
              ${formatearEstado(estado)}
            </span>
          </div>

          <div class="order-products">
            <h4>Productos del pedido</h4>
            <ul>
              ${productosHtml || '<li>Sin productos registrados</li>'}
            </ul>
          </div>

          <p><strong>Total: ${formatearPrecio(pedido.total)}</strong></p>

          <div class="order-status-control">
            <label for="estado-${escaparTexto(id)}">Cambiar estado:</label>

            <select
              id="estado-${escaparTexto(id)}"
              class="order-status-select"
              data-order-id="${escaparTexto(id)}"
            >
              <option value="pendiente" ${estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="enviado" ${estado === 'enviado' ? 'selected' : ''}>Enviado</option>
              <option value="entregado" ${estado === 'entregado' ? 'selected' : ''}>Entregado</option>
            </select>
          </div>
        </article>
      `;
    }).join('');
  }

  // Aplica el filtro seleccionado a los pedidos almacenados.
  function filtrarPedidos() {
    const estadoSeleccionado = filtroEstado.value;

    const pedidosFiltrados = estadoSeleccionado === 'todos'
      ? pedidosOriginales
      : pedidosOriginales.filter(pedido =>
          String(pedido.estado).toLowerCase() === estadoSeleccionado
        );

    renderizarPedidos(pedidosFiltrados);
  }

  // Consulta todos los pedidos registrados en el backend.
  async function cargarPedidos() {
    contenedorPedidos.innerHTML = `
      <div class="orders-empty">
        <p>Cargando pedidos...</p>
      </div>
    `;

    try {
      const respuesta = await authFetch('/pedidos');
      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'No se pudieron cargar los pedidos.');
      }

      pedidosOriginales = Array.isArray(resultado.pedidos)
        ? resultado.pedidos
        : [];

      filtrarPedidos();
    } catch (error) {
      console.error('Error al cargar pedidos:', error);

      contenedorPedidos.innerHTML = `
        <div class="orders-empty">
          <h3>No se pudieron cargar los pedidos</h3>
          <p>${escaparTexto(error.message)}</p>
          <button type="button" id="retry-orders">Intentar nuevamente</button>
        </div>
      `;
    }
  }

  // Actualiza el estado de un pedido seleccionado.
  async function actualizarEstado(select) {
    const idPedido = select.dataset.orderId;
    const nuevoEstado = select.value;

    const pedidoAnterior = pedidosOriginales.find(pedido =>
      String(pedido._id || pedido.id) === String(idPedido)
    );

    if (!pedidoAnterior) return;

    const estadoAnterior = pedidoAnterior.estado;
    select.disabled = true;

    try {
      // Envía el cambio utilizando PUT, como exige la rúbrica.
      const respuesta = await authFetch(`/pedidos/${idPedido}/estado`, {
        method: 'PUT',
        body: JSON.stringify({
          estado: nuevoEstado
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'No se pudo actualizar el pedido.');
      }

      // Actualiza el pedido guardado en memoria con la respuesta del servidor.
      pedidosOriginales = pedidosOriginales.map(pedido =>
        String(pedido._id || pedido.id) === String(idPedido)
          ? resultado.pedido
          : pedido
      );

      mostrarMensaje(
        resultado.mensaje || 'Estado actualizado correctamente.',
        'success'
      );

      filtrarPedidos();
    } catch (error) {
      console.error('Error al actualizar el pedido:', error);

      // Restaura el estado anterior si la actualización falla.
      select.value = estadoAnterior;
      select.disabled = false;

      mostrarMensaje(
        error.message || 'No se pudo actualizar el pedido.',
        'error'
      );
    }
  }

  // Escucha los cambios del filtro.
  filtroEstado.addEventListener('change', filtrarPedidos);

  // Detecta cambios en los selectores de estado de cada pedido.
  contenedorPedidos.addEventListener('change', event => {
    if (event.target.classList.contains('order-status-select')) {
      actualizarEstado(event.target);
    }
  });

  // Permite volver a cargar los pedidos cuando ocurre un error.
  contenedorPedidos.addEventListener('click', event => {
    if (event.target.id === 'retry-orders') {
      cargarPedidos();
    }
  });

  // Carga los pedidos al entrar en la página.
  cargarPedidos();
});
