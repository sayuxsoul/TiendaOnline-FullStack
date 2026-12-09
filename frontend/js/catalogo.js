(function () {
  let productosActuales = [];
  let categoriasCargadas = false;
  let debounceTimer = null;

  const formFiltros = document.getElementById('form-filtros');
  const inputBuscar = document.getElementById('input-buscar');
  const selectCategoria = document.getElementById('select-categoria');
  const btnLimpiar = document.getElementById('btn-limpiar');
  const estadoCatalogo = document.getElementById('estado-catalogo');
  const gridProductos = document.getElementById('grid-productos');

  function obtenerBadgeStock(stockRaw) {
    const stock = Number(stockRaw);
    if (!Number.isFinite(stock) || stock <= 0) {
      return { texto: 'Agotado', clase: 'stock-badge--danger', cantidad: 0 };
    }
    if (stock <= 5) {
      return { texto: 'Últimas unidades', clase: 'stock-badge--warning', cantidad: Math.floor(stock) };
    }
    return { texto: 'En stock', clase: 'stock-badge--success', cantidad: Math.floor(stock) };
  }

  function renderizarCargando() {
    if (estadoCatalogo) {
      estadoCatalogo.innerHTML = '<p class="results-count">Cargando productos...</p>';
    }
    if (!gridProductos) return;

    const skeletons = Array.from({ length: 8 }, () => `
      <article class="skeleton-card" aria-hidden="true">
        <div class="skeleton-box skeleton-media"></div>
        <div class="skeleton-box skeleton-line skeleton-line--med"></div>
        <div class="skeleton-box skeleton-line"></div>
        <div class="skeleton-box skeleton-line skeleton-line--short"></div>
      </article>
    `).join('');

    gridProductos.className = 'products-grid';
    gridProductos.innerHTML = skeletons;
  }

  function renderizarError(mensaje) {
    if (estadoCatalogo) {
      estadoCatalogo.innerHTML = '<p class="results-count">No se pudieron cargar los productos.</p>';
    }
    if (!gridProductos) return;

    gridProductos.className = '';
    gridProductos.innerHTML = `
      <div class="state-box state-box--error">
        <h2>Ocurrió un problema al cargar el catálogo</h2>
        <p>${escaparHtml(mensaje)}</p>
        <button type="button" id="btn-reintentar" class="btn btn-primary">Reintentar</button>
      </div>
    `;

    const btnReintentar = document.getElementById('btn-reintentar');
    if (btnReintentar) {
      btnReintentar.addEventListener('click', () => {
        cargarCatalogo();
      });
    }
  }

  function poblarCategorias(productos) {
    if (!selectCategoria || categoriasCargadas) return;

    const categoriasUnicas = Array.from(
      new Set(
        productos
          .map((p) => (p && typeof p.categoria === 'string' ? p.categoria.trim() : ''))
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b, 'es'));

    const seleccionPrevia = selectCategoria.value;
    const opciones = ['<option value="">Todas las categorías</option>'];

    categoriasUnicas.forEach((cat) => {
      const catSegura = escaparHtml(cat);
      opciones.push(`<option value="${catSegura}">${catSegura}</option>`);
    });

    selectCategoria.innerHTML = opciones.join('');
    if (seleccionPrevia && categoriasUnicas.includes(seleccionPrevia)) {
      selectCategoria.value = seleccionPrevia;
    }
    categoriasCargadas = true;
  }

  function renderizarProductos(productos) {
    if (!gridProductos || !estadoCatalogo) return;

    const hayFiltros = Boolean(
      (inputBuscar && inputBuscar.value.trim()) ||
      (selectCategoria && selectCategoria.value.trim())
    );

    const total = productos.length;
    estadoCatalogo.innerHTML = `
      <p class="results-count">
        Mostrando <strong>${total}</strong> ${total === 1 ? 'producto' : 'productos'}
      </p>
    `;

    if (total === 0) {
      gridProductos.className = '';
      gridProductos.innerHTML = `
        <div class="state-box">
          <h2>No encontramos productos</h2>
          <p>${
            hayFiltros
              ? 'Prueba con otra búsqueda o limpia los filtros aplicados.'
              : 'Aún no hay productos disponibles en el catálogo.'
          }</p>
          ${
            hayFiltros
              ? '<button type="button" id="btn-estado-limpiar" class="btn btn-outline">Limpiar filtros</button>'
              : ''
          }
        </div>
      `;

      const btnEstadoLimpiar = document.getElementById('btn-estado-limpiar');
      if (btnEstadoLimpiar) {
        btnEstadoLimpiar.addEventListener('click', limpiarFiltros);
      }
      return;
    }

    const placeholderSvg = crearImagenPlaceholderSvg();

    gridProductos.className = 'products-grid';
    gridProductos.innerHTML = productos
      .map((producto) => {
        const id = producto._id || producto.id || '';
        const nombre = escaparHtml(producto.nombre || 'Producto sin nombre');
        const descripcion = escaparHtml(producto.descripcion || 'Sin descripción disponible.');
        const categoria = escaparHtml(producto.categoria || 'General');
        const precio = formatearPrecio(producto.precio);
        const imagenUrl = escaparHtml(obtenerImagenUrl(producto.imagen));
        const stockInfo = obtenerBadgeStock(producto.stock);
        const agotado = stockInfo.cantidad <= 0;
        const urlDetalle = `pages/producto.html?id=${encodeURIComponent(id)}`;

        return `
          <article class="product-card">
            <a href="${urlDetalle}" class="product-card-media" aria-label="Ver detalle de ${nombre}">
              <img
                src="${imagenUrl}"
                alt="${nombre}"
                loading="lazy"
                onerror="this.onerror=null;this.src='${placeholderSvg}';"
              >
              <div class="product-card-badges">
                <span class="category-pill">${categoria}</span>
                <span class="stock-badge ${stockInfo.clase}">${stockInfo.texto}</span>
              </div>
            </a>

            <div class="product-card-body">
              <h2 class="product-card-title">
                <a href="${urlDetalle}">${nombre}</a>
              </h2>
              <p class="product-card-desc">${descripcion}</p>

              <div class="product-card-footer">
                <div class="product-price-row">
                  <span class="product-price">${precio}</span>
                  <span class="product-stock-hint">${
                    agotado ? 'Sin existencias' : `${stockInfo.cantidad} disp.`
                  }</span>
                </div>
                <div class="product-card-actions">
                  <a href="${urlDetalle}" class="btn btn-secondary btn-sm">Ver detalle</a>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    data-agregar-id="${escaparHtml(id)}"
                    ${agotado ? 'disabled' : ''}
                  >
                    ${agotado ? 'Agotado' : 'Agregar al carrito'}
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  async function cargarCatalogo() {
    renderizarCargando();

    const params = new URLSearchParams();
    const buscar = inputBuscar ? inputBuscar.value.trim() : '';
    const categoria = selectCategoria ? selectCategoria.value.trim() : '';

    if (buscar) params.set('buscar', buscar);
    if (categoria) params.set('categoria', categoria);

    const queryString = params.toString();
    const url = `${TIENDA_API_URL}/productos${queryString ? `?${queryString}` : ''}`;

    try {
      const respuesta = await fetch(url);
      let data = null;
      try {
        data = await respuesta.json();
      } catch (_jsonErr) {
        data = null;
      }

      if (!respuesta.ok) {
        const msgError =
          (data && data.mensaje) ||
          `Error del servidor (${respuesta.status}).`;
        renderizarError(msgError);
        return;
      }

      const lista = Array.isArray(data)
        ? data
        : data && Array.isArray(data.productos)
          ? data.productos
          : [];

      productosActuales = lista;
      if (!buscar && !categoria) {
        poblarCategorias(lista);
      }
      renderizarProductos(lista);
    } catch (_error) {
      renderizarError('No se pudo conectar con el servidor. Verifica que la API esté en ejecución.');
    }
  }

  function limpiarFiltros() {
    if (debounceTimer) {
      window.clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (inputBuscar) inputBuscar.value = '';
    if (selectCategoria) selectCategoria.value = '';
    cargarCatalogo();
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderizarNavbar('catalogo');

    if (formFiltros) {
      formFiltros.addEventListener('submit', (evento) => {
        evento.preventDefault();
        if (debounceTimer) {
          window.clearTimeout(debounceTimer);
          debounceTimer = null;
        }
        cargarCatalogo();
      });
    }

    if (inputBuscar) {
      inputBuscar.addEventListener('input', () => {
        if (debounceTimer) {
          window.clearTimeout(debounceTimer);
        }
        debounceTimer = window.setTimeout(() => {
          cargarCatalogo();
        }, 300);
      });
    }

    if (selectCategoria) {
      selectCategoria.addEventListener('change', () => {
        cargarCatalogo();
      });
    }

    if (btnLimpiar) {
      btnLimpiar.addEventListener('click', limpiarFiltros);
    }

    if (gridProductos) {
      gridProductos.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-agregar-id]');
        if (!boton || boton.disabled) return;

        const id = boton.getAttribute('data-agregar-id');
        const producto = productosActuales.find((p) => String(p._id || p.id) === String(id));
        if (producto) {
          agregarAlCarrito(producto, 1);
        }
      });
    }

    cargarCatalogo();
  });
})();
