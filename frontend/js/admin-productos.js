(function () {
  const TIPOS_IMAGEN_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];

  const adminMain = document.getElementById('admin-main');

  let productosAdmin = [];
  let productoEnEdicion = null;
  let productoAEliminar = null;
  let enviandoFormulario = false;
  let eliminandoProducto = false;

  function renderizarAccesoRestringido() {
    if (!adminMain) return;
    adminMain.innerHTML = `
      <section class="restricted-card" aria-labelledby="titulo-restringido">
        <div class="restricted-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <h1 id="titulo-restringido">Acceso restringido (Solo administradores)</h1>
        <p>
          Esta sección está reservada exclusivamente para cuentas con rol de administrador.
          Inicia sesión con una cuenta autorizada o regresa al catálogo principal.
        </p>
        <div class="detail-actions" style="justify-content: center;">
          <a href="../index.html" class="btn btn-primary">Volver al catálogo</a>
          <a href="login.html" class="btn btn-secondary">Iniciar sesión</a>
        </div>
      </section>
    `;
  }

  function renderizarEstructuraAdmin() {
    if (!adminMain) return;
    const placeholderSvg = crearImagenPlaceholderSvg();

    adminMain.innerHTML = `
      <section class="admin-header">
        <div>
          <h1>Administración de Productos</h1>
          <p class="admin-subtitle">Crea, edita, actualiza el inventario o elimina productos del catálogo.</p>
        </div>
        <button type="button" id="btn-nuevo-producto" class="btn btn-primary">
          + Nuevo producto
        </button>
      </section>

      <div class="admin-toolbar">
        <div class="input-with-icon admin-search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <label for="input-buscar-admin" class="sr-only">Filtrar tabla de productos</label>
          <input
            type="search"
            id="input-buscar-admin"
            class="form-control"
            placeholder="Filtrar por nombre o categoría..."
            autocomplete="off"
          >
        </div>
        <p id="admin-conteo" class="results-count">Cargando inventario...</p>
      </div>

      <section id="admin-contenido-tabla" aria-live="polite"></section>

      <!-- Modal Crear / Editar Producto -->
      <div id="modal-producto" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-producto-titulo" hidden>
        <div class="modal-dialog">
          <div class="modal-header">
            <h2 id="modal-producto-titulo">Nuevo producto</h2>
            <button type="button" id="btn-cerrar-modal" class="modal-close" aria-label="Cerrar ventana">&times;</button>
          </div>

          <form id="form-producto" novalidate>
            <div class="modal-body">
              <div id="form-alerta" class="form-alert" role="alert" hidden></div>

              <div class="form-group">
                <label for="campo-nombre" class="form-label">Nombre del producto</label>
                <input type="text" id="campo-nombre" name="nombre" class="form-control" placeholder="Ej. Audífonos Inalámbricos Pro" required>
              </div>

              <div class="form-group">
                <label for="campo-descripcion" class="form-label">Descripción</label>
                <textarea id="campo-descripcion" name="descripcion" class="form-control" placeholder="Describe las características principales del producto..." required></textarea>
              </div>

              <div class="form-grid" style="margin-bottom: 1rem;">
                <div class="form-group">
                  <label for="campo-precio" class="form-label">Precio (MXN / USD)</label>
                  <input type="number" id="campo-precio" name="precio" class="form-control" min="0" step="0.01" placeholder="0.00" required>
                </div>

                <div class="form-group">
                  <label for="campo-stock" class="form-label">Stock disponible</label>
                  <input type="number" id="campo-stock" name="stock" class="form-control" min="0" step="1" placeholder="0" required>
                </div>
              </div>

              <div class="form-group">
                <label for="campo-categoria" class="form-label">Categoría</label>
                <input type="text" id="campo-categoria" name="categoria" class="form-control" placeholder="Ej. Electrónica, Hogar, Accesorios" required>
              </div>

              <div class="form-group" style="margin-bottom: 0;">
                <label for="input-imagen" class="form-label">Imagen del producto</label>
                <div id="dropzone-imagen" class="image-upload-area">
                  <div class="image-preview-box">
                    <img id="preview-imagen" src="${placeholderSvg}" alt="Vista previa del producto">
                  </div>
                  <div class="image-upload-controls">
                    <input
                      type="file"
                      id="input-imagen"
                      name="imagen"
                      class="file-input"
                      accept="image/jpeg,image/png,image/webp"
                    >
                    <span id="imagen-ayuda" class="form-hint">
                      Formatos permitidos: JPG, PNG o WEBP. Puedes arrastrar una imagen aquí.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" id="btn-cancelar-modal" class="btn btn-secondary">Cancelar</button>
              <button type="submit" id="btn-guardar-producto" class="btn btn-primary">Guardar producto</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal Confirmar Eliminación -->
      <div id="modal-eliminar" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-eliminar-titulo" hidden>
        <div class="modal-dialog modal-dialog--sm">
          <div class="modal-header">
            <h2 id="modal-eliminar-titulo">Eliminar producto</h2>
            <button type="button" id="btn-cerrar-eliminar" class="modal-close" aria-label="Cerrar ventana">&times;</button>
          </div>
          <div class="modal-body">
            <p id="texto-confirmar-eliminar" style="margin: 0; color: var(--text);"></p>
          </div>
          <div class="modal-footer">
            <button type="button" id="btn-cancelar-eliminar" class="btn btn-secondary">Cancelar</button>
            <button type="button" id="btn-confirmar-eliminar" class="btn btn-danger">Eliminar</button>
          </div>
        </div>
      </div>
    `;
  }

  function obtenerBadgeStockAdmin(stockRaw) {
    const stock = Number(stockRaw);
    if (!Number.isFinite(stock) || stock <= 0) {
      return { texto: 'Agotado (0)', clase: 'stock-badge--danger' };
    }
    const cant = Math.floor(stock);
    if (cant <= 5) {
      return { texto: `Bajo (${cant})`, clase: 'stock-badge--warning' };
    }
    return { texto: `${cant} uds.`, clase: 'stock-badge--success' };
  }

  function renderizarTablaProductos() {
    const contenedorTabla = document.getElementById('admin-contenido-tabla');
    const conteoEl = document.getElementById('admin-conteo');
    const inputFiltro = document.getElementById('input-buscar-admin');
    if (!contenedorTabla) return;

    const termino = inputFiltro ? inputFiltro.value.trim().toLowerCase() : '';
    const filtrados = termino
      ? productosAdmin.filter((p) => {
          const nombre = String(p.nombre || '').toLowerCase();
          const categoria = String(p.categoria || '').toLowerCase();
          return nombre.includes(termino) || categoria.includes(termino);
        })
      : productosAdmin;

    if (conteoEl) {
      conteoEl.textContent = `${filtrados.length} de ${productosAdmin.length} ${
        productosAdmin.length === 1 ? 'producto' : 'productos'
      }`;
    }

    if (productosAdmin.length === 0) {
      contenedorTabla.innerHTML = `
        <div class="state-box">
          <h2>No hay productos registrados</h2>
          <p>Comienza agregando tu primer producto con el botón "+ Nuevo producto".</p>
        </div>
      `;
      return;
    }

    if (filtrados.length === 0) {
      contenedorTabla.innerHTML = `
        <div class="state-box">
          <h2>Sin coincidencias</h2>
          <p>No hay productos que coincidan con "${escaparHtml(termino)}".</p>
        </div>
      `;
      return;
    }

    const placeholderSvg = crearImagenPlaceholderSvg();

    const filasHtml = filtrados
      .map((p) => {
        const id = p._id || p.id || '';
        const nombre = escaparHtml(p.nombre || 'Sin nombre');
        const descripcion = escaparHtml(p.descripcion || '');
        const categoria = escaparHtml(p.categoria || 'General');
        const precio = formatearPrecio(p.precio);
        const imagenUrl = escaparHtml(obtenerImagenUrl(p.imagen));
        const stockBadge = obtenerBadgeStockAdmin(p.stock);

        return `
          <tr>
            <td>
              <img
                src="${imagenUrl}"
                alt="${nombre}"
                class="admin-thumb"
                onerror="this.onerror=null;this.src='${placeholderSvg}';"
              >
            </td>
            <td>
              <div class="admin-product-name">${nombre}</div>
              <p class="admin-product-desc">${descripcion}</p>
            </td>
            <td><span class="category-pill">${categoria}</span></td>
            <td><strong>${precio}</strong></td>
            <td><span class="stock-badge ${stockBadge.clase}">${stockBadge.texto}</span></td>
            <td>
              <div class="table-actions">
                <button
                  type="button"
                  class="btn btn-secondary btn-sm"
                  data-editar-id="${escaparHtml(id)}"
                >Editar</button>
                <button
                  type="button"
                  class="btn btn-ghost-danger btn-sm"
                  data-eliminar-id="${escaparHtml(id)}"
                >Eliminar</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    contenedorTabla.innerHTML = `
      <div class="table-card">
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Imagen</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${filasHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  async function cargarProductosAdmin() {
    const contenedorTabla = document.getElementById('admin-contenido-tabla');
    const conteoEl = document.getElementById('admin-conteo');

    if (conteoEl) conteoEl.textContent = 'Cargando inventario...';
    if (contenedorTabla) {
      contenedorTabla.innerHTML = `
        <div class="state-box">
          <div class="spinner" aria-hidden="true"></div>
          <p>Cargando productos...</p>
        </div>
      `;
    }

    try {
      const respuesta = await fetch(`${TIENDA_API_URL}/productos`);
      let data = null;
      try {
        data = await respuesta.json();
      } catch (_jsonErr) {
        data = null;
      }

      if (!respuesta.ok) {
        const mensaje = (data && data.mensaje) || `Error del servidor (${respuesta.status}).`;
        if (contenedorTabla) {
          contenedorTabla.innerHTML = `
            <div class="state-box state-box--error">
              <h2>No se pudo cargar el inventario</h2>
              <p>${escaparHtml(mensaje)}</p>
              <button type="button" id="btn-reintentar-admin" class="btn btn-primary">Reintentar</button>
            </div>
          `;
          const btn = document.getElementById('btn-reintentar-admin');
          if (btn) btn.addEventListener('click', cargarProductosAdmin);
        }
        return;
      }

      productosAdmin = Array.isArray(data)
        ? data
        : data && Array.isArray(data.productos)
          ? data.productos
          : [];

      renderizarTablaProductos();
    } catch (_error) {
      if (contenedorTabla) {
        contenedorTabla.innerHTML = `
          <div class="state-box state-box--error">
            <h2>Error de conexión</h2>
            <p>No se pudo conectar con la API para obtener los productos.</p>
            <button type="button" id="btn-reintentar-admin" class="btn btn-primary">Reintentar</button>
          </div>
        `;
        const btn = document.getElementById('btn-reintentar-admin');
        if (btn) btn.addEventListener('click', cargarProductosAdmin);
      }
    }
  }

  function mostrarAlertaFormulario(mensaje) {
    const alerta = document.getElementById('form-alerta');
    if (!alerta) return;
    if (!mensaje) {
      alerta.textContent = '';
      alerta.hidden = true;
      return;
    }
    alerta.textContent = mensaje;
    alerta.hidden = false;
  }

  function actualizarPreviewArchivo(archivo) {
    const preview = document.getElementById('preview-imagen');
    const inputImagen = document.getElementById('input-imagen');
    if (!preview) return;

    if (!archivo) {
      preview.src = productoEnEdicion
        ? obtenerImagenUrl(productoEnEdicion.imagen)
        : crearImagenPlaceholderSvg();
      return;
    }

    if (!TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
      mostrarAlertaFormulario('Formato de imagen no válido. Usa JPG, PNG o WEBP.');
      if (inputImagen) inputImagen.value = '';
      preview.src = productoEnEdicion
        ? obtenerImagenUrl(productoEnEdicion.imagen)
        : crearImagenPlaceholderSvg();
      return;
    }

    mostrarAlertaFormulario('');
    const reader = new FileReader();
    reader.onload = function (ev) {
      if (ev.target && typeof ev.target.result === 'string') {
        preview.src = ev.target.result;
      }
    };
    reader.readAsDataURL(archivo);
  }

  function abrirModalProducto(producto = null) {
    productoEnEdicion = producto;

    const modal = document.getElementById('modal-producto');
    const titulo = document.getElementById('modal-producto-titulo');
    const form = document.getElementById('form-producto');
    const campoNombre = document.getElementById('campo-nombre');
    const campoDescripcion = document.getElementById('campo-descripcion');
    const campoPrecio = document.getElementById('campo-precio');
    const campoStock = document.getElementById('campo-stock');
    const campoCategoria = document.getElementById('campo-categoria');
    const inputImagen = document.getElementById('input-imagen');
    const preview = document.getElementById('preview-imagen');
    const imagenAyuda = document.getElementById('imagen-ayuda');
    const btnGuardar = document.getElementById('btn-guardar-producto');

    if (!modal || !form) return;

    form.reset();
    mostrarAlertaFormulario('');

    if (producto) {
      if (titulo) titulo.textContent = 'Editar producto';
      if (btnGuardar) btnGuardar.textContent = 'Guardar cambios';
      if (campoNombre) campoNombre.value = producto.nombre || '';
      if (campoDescripcion) campoDescripcion.value = producto.descripcion || '';
      if (campoPrecio) campoPrecio.value = producto.precio !== undefined ? String(producto.precio) : '';
      if (campoStock) campoStock.value = producto.stock !== undefined ? String(producto.stock) : '';
      if (campoCategoria) campoCategoria.value = producto.categoria || '';
      if (preview) preview.src = obtenerImagenUrl(producto.imagen);
      if (imagenAyuda) {
        imagenAyuda.textContent = 'Opcional al editar: selecciona una nueva imagen JPG, PNG o WEBP solo si deseas reemplazarla.';
      }
    } else {
      if (titulo) titulo.textContent = 'Nuevo producto';
      if (btnGuardar) btnGuardar.textContent = 'Crear producto';
      if (preview) preview.src = crearImagenPlaceholderSvg();
      if (imagenAyuda) {
        imagenAyuda.textContent = 'Obligatoria al crear: sube una imagen en formato JPG, PNG o WEBP.';
      }
    }

    if (inputImagen) inputImagen.value = '';
    modal.hidden = false;
    if (campoNombre) campoNombre.focus();
  }

  function cerrarModalProducto() {
    const modal = document.getElementById('modal-producto');
    if (modal) modal.hidden = true;
    productoEnEdicion = null;
    mostrarAlertaFormulario('');
  }

  function abrirModalEliminar(producto) {
    productoAEliminar = producto;
    const modal = document.getElementById('modal-eliminar');
    const texto = document.getElementById('texto-confirmar-eliminar');
    if (!modal) return;
    if (texto) {
      texto.innerHTML = `¿Seguro que deseas eliminar el producto <strong>${escaparHtml(
        producto.nombre || 'seleccionado'
      )}</strong>? Esta acción no se puede deshacer.`;
    }
    modal.hidden = false;
  }

  function cerrarModalEliminar() {
    const modal = document.getElementById('modal-eliminar');
    if (modal) modal.hidden = true;
    productoAEliminar = null;
  }

  async function manejarSubmitProducto(evento) {
    evento.preventDefault();
    if (enviandoFormulario) return;

    const token = obtenerToken();
    if (!token) {
      mostrarAlertaFormulario('Tu sesión ha expirado. Inicia sesión nuevamente.');
      return;
    }

    const nombre = document.getElementById('campo-nombre').value.trim();
    const descripcion = document.getElementById('campo-descripcion').value.trim();
    const precioStr = document.getElementById('campo-precio').value.trim();
    const stockStr = document.getElementById('campo-stock').value.trim();
    const categoria = document.getElementById('campo-categoria').value.trim();
    const inputImagen = document.getElementById('input-imagen');
    const archivo = inputImagen && inputImagen.files ? inputImagen.files[0] : null;

    if (!nombre) {
      mostrarAlertaFormulario('El nombre del producto es obligatorio.');
      return;
    }
    if (!descripcion) {
      mostrarAlertaFormulario('La descripción del producto es obligatoria.');
      return;
    }
    if (!categoria) {
      mostrarAlertaFormulario('La categoría del producto es obligatoria.');
      return;
    }

    const precio = Number(precioStr);
    if (precioStr === '' || !Number.isFinite(precio) || precio <= 0) {
      mostrarAlertaFormulario('Ingresa un precio válido mayor que 0.');
      return;
    }

    const stock = Number(stockStr);
    if (stockStr === '' || !Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
      mostrarAlertaFormulario('Ingresa un stock válido (número entero mayor o igual a 0).');
      return;
    }

    const esEdicion = Boolean(productoEnEdicion);
    if (!esEdicion && !archivo) {
      mostrarAlertaFormulario('Debes seleccionar una imagen (JPG, PNG o WEBP) para crear el producto.');
      return;
    }

    if (archivo && !TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
      mostrarAlertaFormulario('Formato de imagen no válido. Solo se permiten JPG, PNG o WEBP.');
      return;
    }

    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('descripcion', descripcion);
    formData.append('precio', String(precio));
    formData.append('stock', String(stock));
    formData.append('categoria', categoria);
    if (archivo) {
      formData.append('imagen', archivo);
    }

    const btnGuardar = document.getElementById('btn-guardar-producto');
    const textoOriginal = btnGuardar ? btnGuardar.textContent : 'Guardar';
    enviandoFormulario = true;
    mostrarAlertaFormulario('');
    if (btnGuardar) {
      btnGuardar.disabled = true;
      btnGuardar.textContent = 'Guardando...';
    }

    const id = esEdicion ? productoEnEdicion._id || productoEnEdicion.id : '';
    const url = esEdicion
      ? `${TIENDA_API_URL}/productos/${encodeURIComponent(id)}`
      : `${TIENDA_API_URL}/productos`;
    const metodo = esEdicion ? 'PUT' : 'POST';

    try {
      const respuesta = await fetch(url, {
        method: metodo,
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      let data = null;
      try {
        data = await respuesta.json();
      } catch (_jsonErr) {
        data = null;
      }

      if (!respuesta.ok) {
        const msg =
          (data && data.mensaje) ||
          `No se pudo guardar el producto (código ${respuesta.status}).`;
        mostrarAlertaFormulario(msg);
        return;
      }

      cerrarModalProducto();
      mostrarToast(
        esEdicion ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.',
        'success'
      );
      await cargarProductosAdmin();
    } catch (_error) {
      mostrarAlertaFormulario('Error de conexión con el servidor. Intenta nuevamente.');
    } finally {
      enviandoFormulario = false;
      if (btnGuardar) {
        btnGuardar.disabled = false;
        btnGuardar.textContent = textoOriginal;
      }
    }
  }

  async function confirmarEliminacion() {
    if (!productoAEliminar || eliminandoProducto) return;

    const token = obtenerToken();
    if (!token) {
      mostrarToast('Tu sesión ha expirado. Inicia sesión nuevamente.', 'error');
      cerrarModalEliminar();
      return;
    }

    const id = productoAEliminar._id || productoAEliminar.id;
    const btnConfirmar = document.getElementById('btn-confirmar-eliminar');
    eliminandoProducto = true;
    if (btnConfirmar) {
      btnConfirmar.disabled = true;
      btnConfirmar.textContent = 'Eliminando...';
    }

    try {
      const respuesta = await fetch(`${TIENDA_API_URL}/productos/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      let data = null;
      try {
        data = await respuesta.json();
      } catch (_jsonErr) {
        data = null;
      }

      if (!respuesta.ok) {
        const msg =
          (data && data.mensaje) ||
          `No se pudo eliminar el producto (código ${respuesta.status}).`;
        mostrarToast(msg, 'error');
        return;
      }

      cerrarModalEliminar();
      mostrarToast('Producto eliminado correctamente.', 'success');
      await cargarProductosAdmin();
    } catch (_error) {
      mostrarToast('Error de conexión al intentar eliminar el producto.', 'error');
    } finally {
      eliminandoProducto = false;
      if (btnConfirmar) {
        btnConfirmar.disabled = false;
        btnConfirmar.textContent = 'Eliminar';
      }
    }
  }

  function vincularEventosAdmin() {
    const btnNuevo = document.getElementById('btn-nuevo-producto');
    const inputBuscar = document.getElementById('input-buscar-admin');
    const contenedorTabla = document.getElementById('admin-contenido-tabla');

    const modalProducto = document.getElementById('modal-producto');
    const formProducto = document.getElementById('form-producto');
    const btnCerrarModal = document.getElementById('btn-cerrar-modal');
    const btnCancelarModal = document.getElementById('btn-cancelar-modal');
    const inputImagen = document.getElementById('input-imagen');
    const dropzone = document.getElementById('dropzone-imagen');

    const modalEliminar = document.getElementById('modal-eliminar');
    const btnCerrarEliminar = document.getElementById('btn-cerrar-eliminar');
    const btnCancelarEliminar = document.getElementById('btn-cancelar-eliminar');
    const btnConfirmarEliminar = document.getElementById('btn-confirmar-eliminar');

    if (btnNuevo) {
      btnNuevo.addEventListener('click', () => abrirModalProducto(null));
    }

    if (inputBuscar) {
      inputBuscar.addEventListener('input', renderizarTablaProductos);
    }

    if (contenedorTabla) {
      contenedorTabla.addEventListener('click', (evento) => {
        const btnEditar = evento.target.closest('[data-editar-id]');
        if (btnEditar) {
          const id = btnEditar.getAttribute('data-editar-id');
          const prod = productosAdmin.find((p) => String(p._id || p.id) === String(id));
          if (prod) abrirModalProducto(prod);
          return;
        }

        const btnEliminar = evento.target.closest('[data-eliminar-id]');
        if (btnEliminar) {
          const id = btnEliminar.getAttribute('data-eliminar-id');
          const prod = productosAdmin.find((p) => String(p._id || p.id) === String(id));
          if (prod) abrirModalEliminar(prod);
        }
      });
    }

    if (formProducto) {
      formProducto.addEventListener('submit', manejarSubmitProducto);
    }

    if (btnCerrarModal) btnCerrarModal.addEventListener('click', cerrarModalProducto);
    if (btnCancelarModal) btnCancelarModal.addEventListener('click', cerrarModalProducto);

    if (modalProducto) {
      modalProducto.addEventListener('click', (evento) => {
        if (evento.target === modalProducto) {
          cerrarModalProducto();
        }
      });
    }

    if (inputImagen) {
      inputImagen.addEventListener('change', () => {
        const archivo = inputImagen.files && inputImagen.files[0] ? inputImagen.files[0] : null;
        actualizarPreviewArchivo(archivo);
      });
    }

    if (dropzone && inputImagen) {
      dropzone.addEventListener('dragover', (evento) => {
        evento.preventDefault();
        dropzone.classList.add('is-dragover');
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('is-dragover');
      });

      dropzone.addEventListener('drop', (evento) => {
        evento.preventDefault();
        dropzone.classList.remove('is-dragover');
        const archivos = evento.dataTransfer && evento.dataTransfer.files;
        if (archivos && archivos.length > 0) {
          const archivo = archivos[0];
          if (typeof DataTransfer !== 'undefined') {
            const dt = new DataTransfer();
            dt.items.add(archivo);
            inputImagen.files = dt.files;
          }
          actualizarPreviewArchivo(archivo);
        }
      });
    }

    if (btnCerrarEliminar) btnCerrarEliminar.addEventListener('click', cerrarModalEliminar);
    if (btnCancelarEliminar) btnCancelarEliminar.addEventListener('click', cerrarModalEliminar);
    if (btnConfirmarEliminar) btnConfirmarEliminar.addEventListener('click', confirmarEliminacion);

    if (modalEliminar) {
      modalEliminar.addEventListener('click', (evento) => {
        if (evento.target === modalEliminar) {
          cerrarModalEliminar();
        }
      });
    }

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') {
        if (modalProducto && !modalProducto.hidden) cerrarModalProducto();
        if (modalEliminar && !modalEliminar.hidden) cerrarModalEliminar();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderizarNavbar('admin-productos');

    const token = obtenerToken();
    const usuario = obtenerUsuario();

    if (!token || !usuario || usuario.rol !== 'admin') {
      renderizarAccesoRestringido();
      return;
    }

    renderizarEstructuraAdmin();
    vincularEventosAdmin();
    cargarProductosAdmin();
  });
})();
