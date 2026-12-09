
/**
 * Inicializa la página del carrito cuando el documento está listo.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Referencias a los elementos principales de la página.
  const contenedorProductos = document.getElementById('cart-products');
  const contadorProductos = document.getElementById('cart-items-count');
  const subtotalElemento = document.getElementById('cart-subtotal');
  const totalElemento = document.getElementById('cart-total');
  const botonCompra = document.getElementById('btn-checkout');

  // Carga la barra de navegación de la tienda.
  renderizarNavbar('carrito');

  /**
   * Convierte un precio a formato de pesos dominicanos.
   */
  function mostrarPrecio(precio) {
    return formatearPrecio(precio).replace('$', 'RD$ ');
  }

  /**
   * Calcula y actualiza los valores del resumen de compra.
   */
  function actualizarResumen(carrito) {
    const subtotal = carrito.reduce((total, item) => {
      const precio = Number(item.precio) || 0;
      const cantidad = Number(item.cantidad) || 0;

      return total + precio * cantidad;
    }, 0);

    const cantidadProductos = carrito.reduce((total, item) => {
      return total + (Number(item.cantidad) || 0);
    }, 0);

    // Actualiza el contador y los valores monetarios.
    contadorProductos.textContent =
      `${cantidadProductos} ${cantidadProductos === 1 ? 'producto' : 'productos'}`;

    subtotalElemento.textContent = mostrarPrecio(subtotal);
    totalElemento.textContent = mostrarPrecio(subtotal);

    // El botón permanece desactivado hasta integrar el backend de pedidos.
    botonCompra.disabled = true;
    botonCompra.title = 'La opción de compra estará disponible cuando se integre el módulo de pedidos.';
  }

  /**
   * Muestra un mensaje cuando el carrito no contiene productos.
   */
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

  /**
   * Genera las tarjetas HTML de los productos del carrito.
   */
  function renderizarProductos() {
    const carrito = obtenerCarrito();

    // Si no hay productos, muestra el mensaje correspondiente.
    if (carrito.length === 0) {
      mostrarCarritoVacio();
      actualizarResumen(carrito);
      actualizarBadgeCarrito();
      return;
    }

    // Construye una tarjeta para cada producto guardado.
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

          <!-- Imagen y datos principales del producto -->
          <img
            class="cart-item-image"
            src="${imagen}"
            alt="${nombre}"
          >

          <div class="cart-item-info">
            <h3>${nombre}</h3>
            <p class="cart-item-price">${mostrarPrecio(precio)}</p>

            <!-- Controles para modificar la cantidad -->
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

            <!-- Opción para eliminar el producto -->
            <button
              type="button"
              class="btn btn-ghost-danger btn-sm"
              data-action="eliminar"
              data-id="${id}"
            >
              Eliminar
            </button>
          </div>

          <!-- Importe correspondiente a este producto -->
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

  /**
   * Gestiona los botones de aumentar, disminuir y eliminar.
   * Se utiliza un solo evento para todas las tarjetas.
   */
  contenedorProductos.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-action]');

    if (!boton) return;

    const accion = boton.dataset.action;
    const productoId = boton.dataset.id;

    const carrito = obtenerCarrito();
    const indice = carrito.findIndex(
      (item) => String(item.producto) === productoId
    );

    // Comprueba que el producto todavía exista en el carrito.
    if (indice === -1) return;

    const producto = carrito[indice];

    if (accion === 'aumentar') {
      const cantidadActual = Number(producto.cantidad) || 1;
      const stock = Number(producto.stock) || 0;

      // No permite superar las unidades disponibles.
      if (cantidadActual >= stock) {
        mostrarToast('No hay más unidades disponibles de este producto.', 'warning');
        return;
      }

      producto.cantidad = cantidadActual + 1;
    }

    if (accion === 'disminuir') {
      const cantidadActual = Number(producto.cantidad) || 1;

      // Evita que la cantidad sea menor que una unidad.
      if (cantidadActual > 1) {
        producto.cantidad = cantidadActual - 1;
      }
    }

    if (accion === 'eliminar') {
      // Elimina el producto seleccionado del arreglo.
      carrito.splice(indice, 1);

      mostrarToast(
        `"${producto.nombre}" se eliminó del carrito.`,
        'success'
      );
    }

    // Guarda los cambios y vuelve a dibujar el carrito.
    guardarCarrito(carrito);
    renderizarProductos();
  });

  // Primera carga del carrito al entrar en la página.
  renderizarProductos();
});
