
require('dotenv').config({ quiet: true })

const path = require('path')
const express = require('express')
const cors = require('cors')
const conectarDB = require('./config/db')

const app = express()
const PORT = process.env.PORT || 3000

// Middlewares globales para procesar las solicitudes
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Permite acceder a las imágenes almacenadas en la carpeta uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Sirve el frontend
app.use(express.static(path.join(__dirname, '../frontend')))

app.get('/api', (req, res) => {
  res.json({ mensaje: 'API de la tienda funcionando' })
})

// Rutas de los módulos de la tienda
app.use('/auth', require('./routes/authRoutes'))
app.use('/productos', require('./routes/productoRoutes'))
app.use('/pedidos', require('./routes/pedidoRoutes'))

// Inicia el servidor únicamente cuando MongoDB esté conectado
const iniciar = async () => {
  try {
    await conectarDB()

    app.listen(PORT, () => {
      console.log(`Servidor en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message)
    process.exit(1)
  }
}

iniciar()
