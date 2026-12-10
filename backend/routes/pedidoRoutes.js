
const express = require('express');
const router = express.Router();

const {
  crearPedido,
  obtenerMisPedidos,
  listarPedidos,
  actualizarEstadoPedido
} = require('../controllers/pedidoController');

const {
  verificarToken,
  permitirRoles,
  soloAdmin
} = require('../middlewares/authMiddleware');

// Crear un pedido: solamente clientes autenticados.
router.post('/', verificarToken, permitirRoles('cliente'), crearPedido);

// Consultar el historial del cliente autenticado.
router.get('/mis-pedidos', verificarToken, permitirRoles('cliente'), obtenerMisPedidos);

// Consultar todos los pedidos: solamente administradores.
router.get('/', verificarToken, soloAdmin, listarPedidos);

// Actualizar el estado de un pedido: solamente administradores.
router.put('/:id/estado', verificarToken, soloAdmin, actualizarEstadoPedido);

module.exports = router;
