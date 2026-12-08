const mongoose = require('mongoose')

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
  descripcion: { type: String, required: [true, 'La descripción es obligatoria'], trim: true },
  precio: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    validate: { validator: (valor) => valor > 0, message: 'El precio debe ser mayor que 0' }
  },
  // En minúsculas para que el filtro por categoría sea consistente
  categoria: {
    type: String,
    required: [true, 'La categoría es obligatoria'],
    lowercase: true,
    trim: true
  },
  stock: {
    type: Number,
    required: [true, 'El stock es obligatorio'],
    min: [0, 'El stock no puede ser negativo'],
    validate: { validator: Number.isInteger, message: 'El stock debe ser un número entero' }
  },
  // Ruta de la foto, por ejemplo: uploads/mouse.jpg
  imagen: { type: String, required: [true, 'La imagen es obligatoria'] },
  fechaCreacion: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Producto', productoSchema)