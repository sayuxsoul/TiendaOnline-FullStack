const mongoose = require('mongoose')

// Conecta con MongoDB usando la variable de entorno MONGODB_URI
const conectarDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('Falta la variable MONGODB_URI en el archivo .env')
  }
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('Conectado a MongoDB')
}

module.exports = conectarDB