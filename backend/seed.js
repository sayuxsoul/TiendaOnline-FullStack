require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const conectarDB = require('./config/db')
const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

const productos = [
  { nombre: 'Mouse inalambrico', descripcion: 'Mouse optico con 6 botones',
    precio: 850, categoria: 'accesorios', stock: 20, imagen: 'uploads/mouse.jpg' },
  { nombre: 'Teclado mecanico', descripcion: 'Teclado con switches azules y luz LED',
    precio: 2450, categoria: 'accesorios', stock: 15, imagen: 'uploads/teclado.jpg' },
  { nombre: 'Audifonos con microfono', descripcion: 'Audifonos de diadema con sonido estereo',
    precio: 1600, categoria: 'audio', stock: 12, imagen: 'uploads/audifonos.jpg' },
  { nombre: 'Bocina Bluetooth', descripcion: 'Bocina portatil con 10 horas de bateria',
    precio: 1950, categoria: 'audio', stock: 10, imagen: 'uploads/bocina.jpg' },
  { nombre: 'Monitor 24 pulgadas', descripcion: 'Monitor Full HD con entrada HDMI',
    precio: 8900, categoria: 'pantallas', stock: 8, imagen: 'uploads/monitor.jpg' },
  { nombre: 'Memoria USB 64GB', descripcion: 'Memoria USB 3.0 de alta velocidad',
    precio: 450, categoria: 'almacenamiento', stock: 40, imagen: 'uploads/usb.jpg' }
]

const sembrar = async () => {
  try {
    await conectarDB()
    // Espera a que se creen las colecciones y el índice único del email
    await Promise.all([Usuario.init(), Producto.init(), Pedido.init()])

    // Borra los datos anteriores para no duplicar
    await Pedido.deleteMany({})
    await Producto.deleteMany({})
    await Usuario.deleteMany({})

    await Producto.insertMany(productos)

    // Las contraseñas se guardan encriptadas
    await Usuario.create([
      { nombre: 'Administrador', email: 'admin@tienda.com',
        password: await bcrypt.hash('admin123', 10), rol: 'admin' },
      { nombre: 'Cliente de prueba', email: 'cliente@tienda.com',
        password: await bcrypt.hash('cliente123', 10), rol: 'cliente' }
    ])

    console.log(`Datos de prueba creados: ${productos.length} productos y 2 usuarios`)
  } catch (error) {
    console.error('Error al sembrar los datos:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

sembrar()