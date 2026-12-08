const mongoose = require('mongoose')

const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'El email no es válido']
  },
  // Se guarda encriptada y no se devuelve en las consultas
  password: { type: String, required: [true, 'La contraseña es obligatoria'], select: false },
  rol: { type: String, enum: ['cliente', 'admin'], default: 'cliente' },
  fechaRegistro: { type: Date, default: Date.now }
})

// Quita la contraseña también al responder en JSON
usuarioSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password
    return ret
  }
})

module.exports = mongoose.model('Usuario', usuarioSchema)