require('dotenv').config({ quiet: true })
const path = require('path')
const express = require('express')
const cors = require('cors')
const conectarDB = require('./config/db')

const app = express()
const PORT = process.env.PORT || 3000

// Middlewares globales
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Provee las fotos de los productos desde /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/', (req, res) => {
  res.json({ mensaje: 'API de la tienda funcionando' })
})

// To do:
// Rutas de cada módulo (activar al crearlas)
// app.use('/auth', require('./routes/authRoutes'))
app.use('/productos', require('./routes/productoRoutes'))
// app.use('/pedidos', require('./routes/pedidoRoutes'))

// El servidor solo arranca si la base de datos responde
const iniciar = async () => {
  try {
    await conectarDB()
    app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`))
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message)
    process.exit(1)
  }
}

iniciar()