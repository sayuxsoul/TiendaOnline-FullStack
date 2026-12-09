const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const EXTENSIONES_PERMITIDAS = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const rawBase = path.basename(file.originalname, path.extname(file.originalname));
    const safeBase =
      rawBase
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'producto';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${safeBase}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mimeEsperado = EXTENSIONES_PERMITIDAS[ext];

  if (!mimeEsperado || file.mimetype !== mimeEsperado) {
    return cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP'));
  }

  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const subirImagenProducto = (req, res, next) => {
  upload.single('imagen')(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ mensaje: 'La imagen no debe superar los 5 MB.' });
      }
      return res.status(400).json({ mensaje: `Error al subir la imagen: ${err.message}` });
    }

    return res.status(400).json({ mensaje: err.message || 'Archivo de imagen inválido.' });
  });
};

module.exports = {
  upload,
  subirImagenProducto,
  uploadsDir,
};
