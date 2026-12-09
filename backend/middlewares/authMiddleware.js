const jwt = require('jsonwebtoken')

// 401 = no estás autenticado (sin token, token inválido o vencido)
// Si pasa, deja el usuario en req.usuario = { id, rol }
const verificarToken = (req, res, next) => {
    const header = req.headers.authorization

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ mensaje: 'Acceso denegado: token no proporcionado' })
    }

    const token = header.split(' ')[1]

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.usuario = { id: decoded.id, rol: decoded.rol }
        next()
    } catch (error) {
        return res.status(401).json({ mensaje: 'Token inválido o expirado' })
    }
}

// 403 = estás autenticado, pero tu rol no tiene permiso
// Uso: permitirRoles('admin')  o  permitirRoles('admin', 'cliente')
// Siempre va DESPUÉS de verificarToken
const permitirRoles = (...roles) => (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
        return res.status(403).json({ mensaje: 'Acceso prohibido: no tienes permisos suficientes' })
    }
    next()
}

const soloAdmin = permitirRoles('admin')

module.exports = { verificarToken, permitirRoles, soloAdmin }