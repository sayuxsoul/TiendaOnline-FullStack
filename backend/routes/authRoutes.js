const express = require('express')
const { registrar, login, perfil } = require('../controllers/authController')
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware')

const router = express.Router()

// Públicas
router.post('/registro', registrar)
router.post('/login', login)

// Cualquier usuario con token válido
router.get('/perfil', verificarToken, perfil)

// Solo admin: sirve para demostrar el 403 en las pruebas y en el video
router.get('/admin', verificarToken, soloAdmin, (req, res) => {
	res.json({ mensaje: 'Acceso de administrador concedido' })
})

module.exports = router