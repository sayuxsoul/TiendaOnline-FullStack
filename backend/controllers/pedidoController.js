
const mongoose = require('mongoose')
const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

// Crea un pedido utilizando los precios y el stock reales de MongoDB
const crearPedido = async (req, res) => {
  const session = await mongoose.startSession()

  try {
    const { items } = req.body

    // Comprueba que el pedido tenga al menos un producto
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        mensaje: 'El pedido debe contener al menos un producto.'
      })
    }

    // Agrupa productos repetidos y valida sus cantidades e identificadores
    const productosAgrupados = new Map()

    for (const item of items) {
      const idProducto = item.producto
      const cantidad = Number(item.cantidad)

      if (
        !mongoose.Types.ObjectId.isValid(idProducto) ||
        !Number.isInteger(cantidad) ||
        cantidad < 1
      ) {
        return res.status(400).json({
          mensaje: 'Hay productos o cantidades inválidas en el pedido.'
        })
      }

      const id = idProducto.toString()
      const cantidadActual = productosAgrupados.get(id) || 0

      productosAgrupados.set(id, cantidadActual + cantidad)
    }

    let pedidoCreado

    // La transacción evita guardar pedidos incompletos o descontar stock parcialmente
    await session.withTransaction(async () => {
      const productosPedido = []
      let total = 0

      for (const [id, cantidad] of productosAgrupados) {
        // Descuenta el stock únicamente si hay suficientes unidades disponibles
        const producto = await Producto.findOneAndUpdate(
          {
            _id: id,
            stock: { $gte: cantidad }
          },
          {
            $inc: { stock: -cantidad }
          },
          {
            new: true,
            session
          }
        )

        if (!producto) {
          const error = new Error(
            `El producto ${id} no existe o no tiene suficiente stock.`
          )
          error.statusCode = 400
          throw error
        }

        // El nombre y el precio se toman de la base de datos, nunca del navegador
        productosPedido.push({
          producto: producto._id,
          nombre: producto.nombre,
          precio: producto.precio,
          cantidad
        })

        total += producto.precio * cantidad
      }

      // Guarda el pedido asociado al usuario autenticado
      const nuevoPedido = new Pedido({
        usuario: req.usuario.id,
        items: productosPedido,
        total
      })

      await nuevoPedido.save({ session })
      pedidoCreado = nuevoPedido
    })

    return res.status(201).json({
      mensaje: 'Pedido creado correctamente.',
      pedido: pedidoCreado
    })
  } catch (error) {
    console.error('Error al crear el pedido:', error.message)

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        mensaje: error.message
      })
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        mensaje: error.message
      })
    }

    return res.status(500).json({
      mensaje: 'Error al procesar el pedido.'
    })
  } finally {
    await session.endSession()
  }
}

// Obtiene únicamente los pedidos del cliente autenticado
const obtenerMisPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({
      usuario: req.usuario.id
    }).sort({ fecha: -1 })

    return res.status(200).json({
      total: pedidos.length,
      pedidos
    })
  } catch (error) {
    console.error('Error al consultar los pedidos:', error.message)

    return res.status(500).json({
      mensaje: 'Error al obtener tus pedidos.'
    })
  }
}

// Permite al administrador consultar todos los pedidos
const listarPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 })

    return res.status(200).json({
      total: pedidos.length,
      pedidos
    })
  } catch (error) {
    console.error('Error al listar los pedidos:', error.message)

    return res.status(500).json({
      mensaje: 'Error al obtener los pedidos.'
    })
  }
}

// Permite al administrador actualizar el estado de un pedido
const actualizarEstadoPedido = async (req, res) => {
  try {
    const { id } = req.params
    const { estado } = req.body

    // Comprueba que el identificador sea válido
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        mensaje: 'El ID del pedido no es válido.'
      })
    }

    // Solo se permiten los estados definidos en el modelo
    const estadosPermitidos = ['pendiente', 'enviado', 'entregado']

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        mensaje: 'El estado indicado no es válido.'
      })
    }

    const pedido = await Pedido.findByIdAndUpdate(
      id,
      { estado },
      { new: true, runValidators: true }
    ).populate('usuario', 'nombre email')

    if (!pedido) {
      return res.status(404).json({
        mensaje: 'Pedido no encontrado.'
      })
    }

    return res.status(200).json({
      mensaje: 'Estado del pedido actualizado correctamente.',
      pedido
    })
  } catch (error) {
    console.error('Error al actualizar el pedido:', error.message)

    return res.status(500).json({
      mensaje: 'Error al actualizar el estado del pedido.'
    })
  }
}

module.exports = {
  crearPedido,
  obtenerMisPedidos,
  listarPedidos,
  actualizarEstadoPedido
}
