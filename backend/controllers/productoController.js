const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Producto = require('../models/Producto');

const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');
const SEED_IMAGES = new Set([
  'mouse.jpg',
  'teclado.jpg',
  'audifonos.jpg',
  'bocina.jpg',
  'monitor.jpg',
  'usb.jpg',
]);

const escapeRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const limpiarArchivoSubido = (file) => {
  if (!file || !file.path) return;
  try {
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  } catch (err) {
    console.error('No se pudo limpiar el archivo temporal:', err.message);
  }
};

const eliminarArchivoLocal = (rutaImagen, { protegerSeed = true } = {}) => {
  if (!rutaImagen || typeof rutaImagen !== 'string') return;

  const normalizada = rutaImagen.trim().replace(/\\/g, '/').replace(/^\/+/, '');
  if (!normalizada.startsWith('uploads/')) return;

  const nombreArchivo = normalizada.slice('uploads/'.length);
  if (!nombreArchivo) return;
  if (protegerSeed && SEED_IMAGES.has(nombreArchivo)) return;

  const rutaAbsoluta = path.resolve(UPLOADS_DIR, nombreArchivo);
  if (!rutaAbsoluta.startsWith(`${UPLOADS_DIR}${path.sep}`)) return;

  try {
    if (fs.existsSync(rutaAbsoluta)) {
      fs.unlinkSync(rutaAbsoluta);
    }
  } catch (err) {
    console.error('No se pudo eliminar la imagen local:', err.message);
  }
};

const listarProductos = async (req, res) => {
  try {
    const { buscar, categoria } = req.query;
    const filtro = {};

    if (typeof buscar === 'string' && buscar.trim() !== '') {
      filtro.nombre = { $regex: escapeRegex(buscar.trim()), $options: 'i' };
    }

    if (
      typeof categoria === 'string' &&
      categoria.trim() !== '' &&
      categoria.trim().toLowerCase() !== 'todas'
    ) {
      filtro.categoria = { $regex: `^${escapeRegex(categoria.trim())}$`, $options: 'i' };
    }

    const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 });
    return res.status(200).json(productos);
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar los productos.', error: error.message });
  }
};

const obtenerProductoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de producto inválido.' });
    }

    const producto = await Producto.findById(id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado.' });
    }

    return res.status(200).json(producto);
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al obtener el producto.', error: error.message });
  }
};

const crearProducto = async (req, res) => {
  try {
    const nombre = typeof req.body.nombre === 'string' ? req.body.nombre.trim() : '';
    const descripcion = typeof req.body.descripcion === 'string' ? req.body.descripcion.trim() : '';
    const categoria = typeof req.body.categoria === 'string' ? req.body.categoria.trim() : '';
    const precioRaw = req.body.precio;
    const stockRaw = req.body.stock;
    const precio = Number(precioRaw);
    const stock = Number(stockRaw);
    const imagen = req.file
      ? `uploads/${req.file.filename}`
      : typeof req.body.imagen === 'string'
        ? req.body.imagen.trim()
        : '';

    if (!nombre) {
      limpiarArchivoSubido(req.file);
      return res.status(400).json({ mensaje: 'El nombre del producto es obligatorio.' });
    }
    if (!descripcion) {
      limpiarArchivoSubido(req.file);
      return res.status(400).json({ mensaje: 'La descripción del producto es obligatoria.' });
    }
    if (!categoria) {
      limpiarArchivoSubido(req.file);
      return res.status(400).json({ mensaje: 'La categoría es obligatoria.' });
    }
    if (precioRaw === undefined || precioRaw === null || precioRaw === '' || !Number.isFinite(precio) || precio <= 0) {
      limpiarArchivoSubido(req.file);
      return res.status(400).json({ mensaje: 'El precio debe ser un número mayor que 0.' });
    }
    if (stockRaw === undefined || stockRaw === null || stockRaw === '' || !Number.isInteger(stock) || stock < 0) {
      limpiarArchivoSubido(req.file);
      return res.status(400).json({ mensaje: 'El stock debe ser un número entero mayor o igual a 0.' });
    }
    if (!imagen) {
      limpiarArchivoSubido(req.file);
      return res.status(400).json({ mensaje: 'La imagen del producto es obligatoria.' });
    }

    const nuevoProducto = new Producto({
      nombre,
      descripcion,
      precio,
      categoria,
      stock,
      imagen,
    });

    const productoGuardado = await nuevoProducto.save();
    return res.status(201).json(productoGuardado);
  } catch (error) {
    limpiarArchivoSubido(req.file);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ mensaje: error.message });
    }
    return res.status(500).json({ mensaje: 'Error al crear el producto.', error: error.message });
  }
};

const actualizarProducto = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      limpiarArchivoSubido(req.file);
      return res.status(400).json({ mensaje: 'ID de producto inválido.' });
    }

    const producto = await Producto.findById(id);
    if (!producto) {
      limpiarArchivoSubido(req.file);
      return res.status(404).json({ mensaje: 'Producto no encontrado.' });
    }

    if (req.body.nombre !== undefined) {
      const nombre = typeof req.body.nombre === 'string' ? req.body.nombre.trim() : '';
      if (!nombre) {
        limpiarArchivoSubido(req.file);
        return res.status(400).json({ mensaje: 'El nombre del producto no puede estar vacío.' });
      }
      producto.nombre = nombre;
    }

    if (req.body.descripcion !== undefined) {
      const descripcion = typeof req.body.descripcion === 'string' ? req.body.descripcion.trim() : '';
      if (!descripcion) {
        limpiarArchivoSubido(req.file);
        return res.status(400).json({ mensaje: 'La descripción del producto no puede estar vacía.' });
      }
      producto.descripcion = descripcion;
    }

    if (req.body.categoria !== undefined) {
      const categoria = typeof req.body.categoria === 'string' ? req.body.categoria.trim() : '';
      if (!categoria) {
        limpiarArchivoSubido(req.file);
        return res.status(400).json({ mensaje: 'La categoría no puede estar vacía.' });
      }
      producto.categoria = categoria;
    }

    if (req.body.precio !== undefined) {
      const precioRaw = req.body.precio;
      const precio = Number(precioRaw);
      if (precioRaw === null || precioRaw === '' || !Number.isFinite(precio) || precio <= 0) {
        limpiarArchivoSubido(req.file);
        return res.status(400).json({ mensaje: 'El precio debe ser un número mayor que 0.' });
      }
      producto.precio = precio;
    }

    if (req.body.stock !== undefined) {
      const stockRaw = req.body.stock;
      const stock = Number(stockRaw);
      if (stockRaw === null || stockRaw === '' || !Number.isInteger(stock) || stock < 0) {
        limpiarArchivoSubido(req.file);
        return res.status(400).json({ mensaje: 'El stock debe ser un número entero mayor o igual a 0.' });
      }
      producto.stock = stock;
    }

    const imagenAnterior = producto.imagen;

    if (req.file) {
      producto.imagen = `uploads/${req.file.filename}`;
    } else if (req.body.imagen !== undefined) {
      const imagen = typeof req.body.imagen === 'string' ? req.body.imagen.trim() : '';
      if (!imagen) {
        return res.status(400).json({ mensaje: 'La imagen del producto no puede estar vacía.' });
      }
      producto.imagen = imagen;
    }

    const productoActualizado = await producto.save();

    if (req.file && imagenAnterior && imagenAnterior !== productoActualizado.imagen) {
      eliminarArchivoLocal(imagenAnterior, { protegerSeed: true });
    }

    return res.status(200).json(productoActualizado);
  } catch (error) {
    limpiarArchivoSubido(req.file);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ mensaje: error.message });
    }
    return res.status(500).json({ mensaje: 'Error al actualizar el producto.', error: error.message });
  }
};

const eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de producto inválido.' });
    }

    const producto = await Producto.findByIdAndDelete(id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado.' });
    }

    eliminarArchivoLocal(producto.imagen, { protegerSeed: true });

    return res.status(200).json({
      mensaje: 'Producto eliminado correctamente',
      producto,
    });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al eliminar el producto.', error: error.message });
  }
};

module.exports = {
  listarProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
