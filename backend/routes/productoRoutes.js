const express = require('express');
const {
  listarProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} = require('../controllers/productoController');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');
const { subirImagenProducto } = require('../middlewares/upload');

const router = express.Router();

router.get('/', listarProductos);
router.get('/:id', obtenerProductoPorId);
router.post('/', verificarToken, soloAdmin, subirImagenProducto, crearProducto);
router.put('/:id', verificarToken, soloAdmin, subirImagenProducto, actualizarProducto);
router.delete('/:id', verificarToken, soloAdmin, eliminarProducto);

module.exports = router;
