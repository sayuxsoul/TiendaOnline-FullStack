const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// Token con el id y el rol del usuario
const generarToken = (usuario) =>
    jwt.sign(
        { id: usuario._id, rol: usuario.rol },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    )

// Lo único del usuario que se envía al frontend (nunca el password)
const datosPublicos = (usuario) => ({
    id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol
})

// POST /auth/registro
const registrar = async (req, res) => {
    try {
        const { nombre, email, password } = req.body

        if (!nombre || !email || !password) {
            return res.status(400).json({ mensaje: 'Nombre, email y contraseña son obligatorios' })
        }
        if (password.length < 6) {
            return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' })
        }

        const existe = await Usuario.findOne({ email: email.toLowerCase().trim() })
        if (existe) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }

        const passwordHash = await bcrypt.hash(password, 10)

        // El rol NO se lee del body: todo el que se registra es "cliente".
        // Si se aceptara del body, cualquiera podría crearse como admin.
        const usuario = await Usuario.create({
            nombre,
            email,
            password: passwordHash,
            rol: 'cliente'
        })

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            token: generarToken(usuario),
            usuario: datosPublicos(usuario)
        })
    } catch (error) {
        if (error.name === 'ValidationError') {
            const mensajes = Object.values(error.errors).map((e) => e.message).join(', ')
            return res.status(400).json({ mensaje: mensajes })
        }
        console.error('Error en registrar:', error.message)
        res.status(500).json({ mensaje: 'Error del servidor' })
    }
}

// POST /auth/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' })
        }

        // El modelo tiene password con select:false, por eso hay que pedirlo aquí
        const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() }).select('+password')

        // Mismo mensaje si falla el email o la contraseña, para no dar pistas
        if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
            return res.status(401).json({ mensaje: 'Credenciales incorrectas' })
        }

        res.json({
            mensaje: 'Inicio de sesión exitoso',
            token: generarToken(usuario),
            usuario: datosPublicos(usuario)
        })
    } catch (error) {
        console.error('Error en login:', error.message)
        res.status(500).json({ mensaje: 'Error del servidor' })
    }
}

// GET /auth/perfil (requiere token)
const perfil = async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.usuario.id)
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' })
        }
        res.json({ usuario: datosPublicos(usuario) })
    } catch (error) {
        console.error('Error en perfil:', error.message)
        res.status(500).json({ mensaje: 'Error del servidor' })
    }
}

module.exports = { registrar, login, perfil }