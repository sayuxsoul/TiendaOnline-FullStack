
/**
 * Inicializa la página del carrito cuando el documento está listo.
 */
document.addEventListener('DOMContentLoaded', () => {
  const contenedorProductos = document.getElementById('cart-products');
  const contadorProductos = document.getElementById('cart-items-count');
  const subtotalElemento = document.getElementById('cart-subtotal');
  const totalElemento = document.getElementById('cart-total');
  const botonCompra = document.getElementById('btn-checkout');

  // Carga la barra de navegación de la tienda.
  renderizarNavbar('carrito');

  // Convierte los precios al formato de pesos dominicanos.
  function mostrarPrecio(precio) {
    return formatearPrecio(precio).replace('$', 'RD$ ');
  }

  // Actualiza el resumen de la compra.
  function actualizarResumen(carrito) {
    const subtotal = carrito.reduce((total, item) => {
      return total + (Number(item.precio) || 0) * (Number(item.cantidad) || 0);
    }, 0);

    const cantidadProductos = carrito.reduce((total, item) => {
      return total + (Number(item.cantidad) || 0);
    }, 0);

    contadorProductos.textContent =
      `${cantidadProductos} ${cantidadProductos === 1 ? 'producto' : 'productos'}`;

    subtotalElemento.textContent = mostrarPrecio(subtotal);
    totalElemento.textContent = mostrarPrecio(subtotal);

    // El botón se habilita únicamente cuando hay productos.
    botonCompra.disabled = carrito.length === 0;
    botonCompra.title = carrito.length === 0
      ? 'Agrega productos antes de finalizar la compra.'
      : 'Finalizar compra';
  }

  // Muestra un mensaje cuando el carrito está vacío.
  function mostrarCarritoVacio() {
    contenedorProductos.innerHTML = `
      <div class="cart-empty">
        <h3>Tu carrito está vacío</h3>
        <p>Agrega algunos productos del catálogo para comenzar tu compra.</p>
        <a href="../index.html" class="btn btn-primary">
          Explorar productos
        </a>
      </div>
    `;
  }

  // Genera las tarjetas de los productos guardados en el carrito.
  function renderizarProductos() {
    const carrito = obtenerCarrito();

    if (carrito.length === 0) {
      mostrarCarritoVacio();
      actualizarResumen(carrito);
      actualizarBadgeCarrito();
      return;
    }

    contenedorProductos.innerHTML = carrito.map((item) => {
      const id = escaparHtml(item.producto);
      const nombre = escaparHtml(item.nombre);
      const imagen = escaparHtml(obtenerImagenUrl(item.imagen));
      const precio = Number(item.precio) || 0;
      const cantidad = Math.max(1, Number(item.cantidad) || 1);
      const stock = Math.max(0, Number(item.stock) || 0);
      const totalProducto = precio * cantidad;

      return `
        <article class="cart-item">
          <img
            class="cart-item-image"
            src="${imagen}"
            alt="${nombre}"
          >

          <div class="cart-item-info">
            <h3>${nombre}</h3>
            <p class="cart-item-price">${mostrarPrecio(precio)}</p>

            <div class="quantity-row">
              <span class="quantity-label">Cantidad:</span>

              <div class="quantity-stepper">
                <button
                  type="button"
                  class="stepper-btn"
                  data-action="disminuir"
                  data-id="${id}"
                  aria-label="Disminuir cantidad"
                  ${cantidad <= 1 ? 'disabled' : ''}
                >−</button>

                <span class="stepper-input">${cantidad}</span>

                <button
                  type="button"
                  class="stepper-btn"
                  data-action="aumentar"
                  data-id="${id}"
                  aria-label="Aumentar cantidad"
                  ${cantidad >= stock ? 'disabled' : ''}
                >+</button>
              </div>
            </div>

            <button
              type="button"
              class="btn btn-ghost-danger btn-sm"
              data-action="eliminar"
              data-id="${id}"
            >
              Eliminar
            </button>
          </div>

          <div class="cart-item-total">
            <span>Total:</span>
            <strong>${mostrarPrecio(totalProducto)}</strong>
          </div>
        </article>
      `;
    }).join('');

    actualizarResumen(carrito);
    actualizarBadgeCarrito();
  }

  // Gestiona los botones de aumentar, disminuir y eliminar productos.
  contenedorProductos.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-action]');

    if (!boton) return;

    const accion = boton.dataset.action;
    const productoId = boton.dataset.id;
    const carrito = obtenerCarrito();

    const indice = carrito.findIndex(
      (item) => String(item.producto) === productoId
    );

    if (indice === -1) return;

    const producto = carrito[indice];

    if (accion === 'aumentar') {
      const cantidadActual = Number(producto.cantidad) || 1;
      const stock = Number(producto.stock) || 0;

      if (cantidadActual >= stock) {
        mostrarToast('No hay más unidades disponibles de este producto.', 'warning');
        return;
      }

      producto.cantidad = cantidadActual + 1;
    }

    if (accion === 'disminuir') {
      const cantidadActual = Number(producto.cantidad) || 1;

      if (cantidadActual > 1) {
        producto.cantidad = cantidadActual - 1;
      }
    }

    if (accion === 'eliminar') {
      carrito.splice(indice, 1);

      mostrarToast(
        `"${producto.nombre}" se eliminó del carrito.`,
        'success'
      );
    }

    guardarCarrito(carrito);
    renderizarProductos();
  });

  // Envía los productos al backend para registrar la compra.
  async function finalizarCompra() {
    const carrito = obtenerCarrito();

    if (carrito.length === 0) {
      mostrarToast('Tu carrito está vacío.', 'warning');
      return;
    }

    // Comprueba que el cliente haya iniciado sesión.
    if (!getToken() || !getUsuario()) {
      mostrarToast('Debes iniciar sesión para comprar.', 'warning');
      window.location.href = 'login.html';
      return;
    }

    if (getUsuario().rol !== 'cliente') {
      mostrarToast('Debes iniciar sesión como cliente para comprar.', 'warning');
      return;
    }

    botonCompra.disabled = true;
    botonCompra.textContent = 'Procesando compra...';

    try {
      // Solo enviamos identificadores y cantidades.
      // El backend obtiene los precios reales desde MongoDB.
      const items = carrito.map((item) => ({
        producto: item.producto,
        cantidad: Number(item.cantidad)
      }));

      const respuesta = await authFetch('/pedidos', {
        method: 'POST',
        body: JSON.stringify({ items })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo completar la compra.');
      }

      // Vacía el carrito únicamente después de confirmar la compra.
      guardarCarrito([]);

      mostrarToast('¡Compra realizada correctamente!', 'success');
      renderizarProductos();

    } catch (error) {
      mostrarToast(error.message || 'Ocurrió un error al procesar la compra.', 'error');
    } finally {
      botonCompra.textContent = 'Finalizar compra';
      botonCompra.disabled = obtenerCarrito().length === 0;
    }
  }

  // Escucha el botón de finalizar compra.
  botonCompra.addEventListener('click', finalizarCompra);

  // Primera carga del carrito.
  renderizarProductos();
});
