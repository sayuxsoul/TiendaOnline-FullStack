const mongoose = require('mongoose')

// Se copian nombre y precio para que el historial no cambie si el producto se edita
const itemSchema = new mongoose.Schema({
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
  nombre: { type: String, required: true },
  precio: { type: Number, required: true, min: 0 },
  cantidad: {
    type: Number,
    required: true,
    min: [1, 'La cantidad mínima es 1'],
    validate: { validator: Number.isInteger, message: 'La cantidad debe ser un número entero' }
  }
}, { _id: false })

const pedidoSchema = new mongoose.Schema({
  // Referencia al cliente que hizo el pedido
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  items: {
    type: [itemSchema],
    validate: { validator: (lista) => lista.length > 0, message: 'El pedido no tiene productos' }
  },
  total: { type: Number, required: true, min: 0 },
  estado: { type: String, enum: ['pendiente', 'enviado', 'entregado'], default: 'pendiente' },
  fecha: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Pedido', pedidoSchema)