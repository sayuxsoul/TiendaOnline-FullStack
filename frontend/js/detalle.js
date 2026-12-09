(function () {
  const detalleContenido = document.getElementById('detalle-contenido');
  const breadcrumbActual = document.getElementById('breadcrumb-actual');

  function renderizarCargando() {
    if (!detalleContenido) return;
    detalleContenido.innerHTML = `
      <div class="state-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>Cargando información del producto...</p>
      </div>
    `;
  }

  function renderizarError(titulo, mensaje, mostrarReintentar, onReintentar) {
    if (!detalleContenido) return;
    detalleContenido.innerHTML = `
      <div class="state-box state-box--error">
        <h1>${escaparHtml(titulo)}</h1>
        <p>${escaparHtml(mensaje)}</p>
        <div class="detail-actions" style="justify-content: center;">
          <a href="../index.html" class="btn btn-primary">Volver al catálogo</a>
          ${
            mostrarReintentar
              ? '<button type="button" id="btn-reintentar-detalle" class="btn btn-secondary">Reintentar</button>'
              : ''
          }
        </div>
      </div>
    `;

    if (mostrarReintentar && typeof onReintentar === 'function') {
      const btnReintentar = document.getElementById('btn-reintentar-detalle');
      if (btnReintentar) {
        btnReintentar.addEventListener('click', onReintentar);
      }
    }
  }

  function obtenerEstadoStock(stockRaw) {
    const stock = Number(stockRaw);
    if (!Number.isFinite(stock) || stock <= 0) {
      return {
        cantidad: 0,
        texto: 'Agotado',
        clase: 'stock-badge--danger'
      };
    }
    const cantidad = Math.floor(stock);
    if (cantidad <= 5) {
      return {
        cantidad,
        texto: `Últimas unidades (${cantidad} disponibles)`,
        clase: 'stock-badge--warning'
      };
    }
    return {
      cantidad,
      texto: `En stock (${cantidad} disponibles)`,
      clase: 'stock-badge--success'
    };
  }

  function renderizarDetalle(producto) {
    if (!detalleContenido) return;

    const nombre = producto.nombre || 'Producto';
    const categoria = producto.categoria || 'General';
    const descripcion = producto.descripcion || 'Este producto no cuenta con una descripción detallada.';
    const precio = formatearPrecio(producto.precio);
    const imagenUrl = escaparHtml(obtenerImagenUrl(producto.imagen));
    const placeholderSvg = crearImagenPlaceholderSvg();
    const stockInfo = obtenerEstadoStock(producto.stock);
    const agotado = stockInfo.cantidad <= 0;

    document.title = `Amicol — ${nombre}`;
    if (breadcrumbActual) {
      breadcrumbActual.textContent = nombre;
    }

    detalleContenido.innerHTML = `
      <article class="detail-card">
        <div class="detail-grid">
          <div class="detail-media">
            <img
              src="${imagenUrl}"
              alt="${escaparHtml(nombre)}"
              onerror="this.onerror=null;this.src='${placeholderSvg}';"
            >
          </div>

          <div class="detail-info">
            <div class="detail-meta-row">
              <span class="category-pill">${escaparHtml(categoria)}</span>
              <span class="stock-badge ${stockInfo.clase}">${escaparHtml(stockInfo.texto)}</span>
            </div>

            <h1 class="detail-title">${escaparHtml(nombre)}</h1>
            <div class="detail-price">${precio}</div>

            <p class="detail-description">${escaparHtml(descripcion)}</p>

            <div class="detail-purchase-box">
              <div class="quantity-row">
                <label for="input-cantidad" class="quantity-label">Cantidad:</label>
                <div class="quantity-stepper">
                  <button
                    type="button"
                    id="btn-menos"
                    class="stepper-btn"
                    aria-label="Disminuir cantidad"
                    ${agotado ? 'disabled' : ''}
                  >−</button>
                  <input
                    type="number"
                    id="input-cantidad"
                    class="stepper-input"
                    value="${agotado ? 0 : 1}"
                    min="${agotado ? 0 : 1}"
                    max="${stockInfo.cantidad}"
                    ${agotado ? 'disabled' : ''}
                  >
                  <button
                    type="button"
                    id="btn-mas"
                    class="stepper-btn"
                    aria-label="Aumentar cantidad"
                    ${agotado ? 'disabled' : ''}
                  >+</button>
                </div>
              </div>

              <div class="detail-actions">
                <button
                  type="button"
                  id="btn-agregar-detalle"
                  class="btn btn-primary"
                  ${agotado ? 'disabled' : ''}
                >
                  ${agotado ? 'Producto agotado' : 'Agregar al carrito'}
                </button>
                <a href="../index.html" class="btn btn-secondary">Seguir comprando</a>
              </div>
            </div>
          </div>
        </div>
      </article>
    `;

    if (agotado) return;

    const inputCantidad = document.getElementById('input-cantidad');
    const btnMenos = document.getElementById('btn-menos');
    const btnMas = document.getElementById('btn-mas');
    const btnAgregar = document.getElementById('btn-agregar-detalle');

    function sincronizarCantidad(valorDeseado) {
      let val = Math.floor(Number(valorDeseado));
      if (!Number.isFinite(val) || val < 1) {
        val = 1;
      }
      if (val > stockInfo.cantidad) {
        val = stockInfo.cantidad;
      }
      if (inputCantidad) {
        inputCantidad.value = String(val);
      }
      if (btnMenos) {
        btnMenos.disabled = val <= 1;
      }
      if (btnMas) {
        btnMas.disabled = val >= stockInfo.cantidad;
      }
      return val;
    }

    sincronizarCantidad(1);

    if (btnMenos) {
      btnMenos.addEventListener('click', () => {
        const actual = Number(inputCantidad ? inputCantidad.value : 1);
        sincronizarCantidad(actual - 1);
      });
    }

    if (btnMas) {
      btnMas.addEventListener('click', () => {
        const actual = Number(inputCantidad ? inputCantidad.value : 1);
        sincronizarCantidad(actual + 1);
      });
    }

    if (inputCantidad) {
      inputCantidad.addEventListener('change', () => {
        sincronizarCantidad(inputCantidad.value);
      });
      inputCantidad.addEventListener('blur', () => {
        sincronizarCantidad(inputCantidad.value);
      });
    }

    if (btnAgregar) {
      btnAgregar.addEventListener('click', () => {
        const cantidadFinal = sincronizarCantidad(inputCantidad ? inputCantidad.value : 1);
        agregarAlCarrito(producto, cantidadFinal);
      });
    }
  }

  async function cargarProducto(id) {
    renderizarCargando();

    try {
      const respuesta = await fetch(`${TIENDA_API_URL}/productos/${encodeURIComponent(id)}`);
      let data = null;
      try {
        data = await respuesta.json();
      } catch (_jsonErr) {
        data = null;
      }

      if (!respuesta.ok) {
        const mensaje =
          (data && data.mensaje) ||
          (respuesta.status === 404
            ? 'El producto solicitado no existe o fue eliminado.'
            : respuesta.status === 400
              ? 'El identificador del producto no es válido.'
              : `No se pudo obtener el producto (código ${respuesta.status}).`);
        renderizarError('Producto no disponible', mensaje, respuesta.status >= 500, () => cargarProducto(id));
        return;
      }

      const producto = data && data.producto ? data.producto : data;
      if (!producto || !(producto._id || producto.id)) {
        renderizarError('Producto no encontrado', 'La respuesta del servidor no contiene los datos del producto.', false);
        return;
      }

      renderizarDetalle(producto);
    } catch (_error) {
      renderizarError(
        'Error de conexión',
        'No se pudo conectar con el servidor. Verifica que la API esté disponible.',
        true,
        () => cargarProducto(id)
      );
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderizarNavbar('detalle');

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id || !id.trim()) {
      renderizarError(
        'Producto no especificado',
        'No se indicó ningún identificador de producto en la URL.',
        false
      );
      return;
    }

    cargarProducto(id.trim());
  });
})();
