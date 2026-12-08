# Base de datos

MongoDB (Atlas) con Mongoose. Base de datos: `tienda`.

## Cómo levantar el proyecto

1. Requiere Node 20.19 o superior.
2. `cd backend` y luego `npm install`.
3. Copiar `.env.example` como `.env` y completar `PORT`, `MONGODB_URI` y `JWT_SECRET`.
4. `npm run seed` para cargar los datos de prueba.
5. `npm run dev` y abrir http://localhost:3000

**Cuidado:** `npm run seed` borra usuarios, productos y pedidos antes de insertar. Si el equipo comparte la base de datos, avisar antes de ejecutarlo.

## Colecciones

### usuarios (modelo `Usuario`)

| Campo | Tipo | Reglas |
|---|---|---|
| nombre | String | obligatorio |
| email | String | obligatorio, único, en minúsculas |
| password | String | obligatorio, se guarda el hash; oculto en consultas |
| rol | String | `cliente` (por defecto) o `admin` |
| fechaRegistro | Date | automática |

### productos (modelo `Producto`)

| Campo | Tipo | Reglas |
|---|---|---|
| nombre | String | obligatorio |
| descripcion | String | obligatorio |
| precio | Number | obligatorio, mayor que 0 |
| categoria | String | obligatorio, en minúsculas |
| stock | Number | obligatorio, entero, mínimo 0 |
| imagen | String | obligatorio, ruta como `uploads/mouse.jpg` |
| fechaCreacion | Date | automática |

### pedidos (modelo `Pedido`)

| Campo | Tipo | Reglas |
|---|---|---|
| usuario | ObjectId | referencia a `Usuario` |
| items | Array | al menos un elemento |
| items.producto | ObjectId | referencia a `Producto` |
| items.nombre | String | copia al momento de comprar |
| items.precio | Number | copia al momento de comprar |
| items.cantidad | Number | entero, mínimo 1 |
| total | Number | obligatorio |
| estado | String | `pendiente` (por defecto), `enviado`, `entregado` |
| fecha | Date | automática |

## Relaciones

- Un usuario tiene muchos pedidos (`Pedido.usuario`).
- Un pedido tiene varios productos (`Pedido.items[].producto`).

Ejemplo: `Pedido.find({ usuario: id }).populate('items.producto')`

## Credenciales de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

## Notas para los siguientes módulos

### Autenticación (Jhonson)

- Usar el modelo `Usuario` tal como está.
- Para el login: `Usuario.findOne({ email }).select('+password')` y `bcrypt.compare`.
- El modelo **no** encripta solo: en el registro, hacer `bcrypt.hash(password, 10)` antes de guardar.
- En el registro, no tomar `rol` de `req.body`.
- Las dependencias `bcryptjs` y `jsonwebtoken` ya están instaladas. Secreto: `process.env.JWT_SECRET`.
- Activar la línea de `/auth` en `app.js`.

### Productos (Amicol)

- `multer` ya está instalado; guardar las fotos en `backend/uploads/` y en `imagen` poner `uploads/archivo.jpg`.
- La foto se ve en `http://localhost:3000/uploads/archivo.jpg`.
- `categoria` se guarda en minúsculas.

### Pedidos (Ángel)

- Calcular precios y total en el backend, leyendo los productos de la base de datos.
- Para descontar stock sin quedar en negativo: `Producto.findOneAndUpdate({ _id, stock: { $gte: cantidad } }, { $inc: { stock: -cantidad } })`. Si devuelve `null`, no hay stock suficiente.
