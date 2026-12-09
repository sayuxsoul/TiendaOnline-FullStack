
# TiendaOnline-FullStack

Sistema de tienda en línea desarrollado como proyecto final de la asignatura Programación Web — Full Stack.

La aplicación permite a los clientes registrarse, iniciar sesión, consultar productos, agregarlos al carrito, realizar compras y consultar su historial de pedidos. También cuenta con un panel administrativo para gestionar productos y pedidos.

## 1. Integrantes y división del trabajo

| Integrante               | Matrícula | Área asignada                                      |
| ------------------------ | --------- | -------------------------------------------------- |
| Ángel Elías Sarite Feliz | 2025-0972 | Carrito de compras, historial y gestión de pedidos |
| Ivan Hernandez           | 2025-1875 | Base de datos, modelos y documentación de datos    |
| Jhonson Batista          | 2025-1948 | Autenticación, registro, login, JWT y roles        |
| Maicol                   | 2025-0995 | Productos, catálogo y funcionalidades relacionadas |

## 2. Tecnologías utilizadas

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- dotenv
- cors
- nodemon

### Frontend

- HTML5
- CSS3
- JavaScript
- LocalStorage y SessionStorage

## 3. Estructura del proyecto

```text
TiendaOnline-FullStack/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── .env.example
│   ├── app.js
│   ├── seed.js
│   └── package.json
│
├── docs/
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── index.html
│
├── .gitignore
└── README.md
```

## 4. Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js y npm.
- Una conexión a MongoDB, local o mediante MongoDB Atlas.
- Visual Studio Code o un editor de código.
- Git (opcional, para clonar el repositorio).

## 5. Instalación del proyecto

Clonar el repositorio:

```bash
git clone https://github.com/sayuxsoul/TiendaOnline-FullStack.git
```

Entrar a la carpeta:

```bash
cd TiendaOnline-FullStack
```

### Configuración del backend

Entrar a la carpeta backend:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` tomando como referencia `.env.example`.

Configurar las variables:

```env
MONGODB_URI=TU_CADENA_DE_CONEXION
PORT=3000
JWT_SECRET=TU_CLAVE_SECRETA
```

Sustituir los valores de ejemplo por los correspondientes a la configuración local.

### Inicializar la base de datos

Ejecutar el script de siembra:

```bash
npm run seed
```

Este comando debe preparar los datos de prueba del sistema.

### Iniciar el servidor

```bash
npm run dev
```

El backend se ejecutará en:

```text
http://localhost:3000
```

## 6. Ejecución del frontend

Con el backend funcionando:

1. Abrir la carpeta del proyecto en Visual Studio Code.
2. Abrir `frontend/index.html` mediante Live Server.
3. Acceder a la dirección local que proporciona Live Server.

El frontend consume la API del backend para consultar productos, autenticar usuarios y gestionar los pedidos.

## 7. Credenciales de prueba

Credenciales de las cuentas de prueba configuradas en el script de siembra:

| Tipo de usuario | Correo                                           | Contraseña |
| --------------- | ------------------------------------------------ | ---------- |
| Administrador   | [admin@tienda.com](mailto\:admin@tienda.com)     | admin123   |
| Cliente         | [cliente@tienda.com](mailto\:cliente@tienda.com) | cliente123 |

Estas credenciales deben coincidir con las cuentas creadas realmente por `seed.js`.

## 8. Funcionalidades del sistema

### Cliente

- Registro de cuenta.
- Inicio y cierre de sesión.
- Consulta del catálogo de productos.
- Búsqueda y filtrado de productos.
- Visualización de detalles de productos.
- Agregar productos al carrito.
- Modificar cantidades y eliminar productos.
- Finalizar compras.
- Consultar historial de pedidos.

### Administrador

- Inicio de sesión administrativo.
- Gestión de productos.
- Consulta de pedidos de los clientes.
- Filtrado de pedidos por estado.
- Actualización del estado de los pedidos.

## 9. API REST — Endpoints

Los siguientes son los endpoints principales que utiliza el sistema. Los métodos deben coincidir con los implementados en las rutas del backend.

### Autenticación

| Método | Ruta           | Descripción          |
| ------ | -------------- | -------------------- |
| POST   | /auth/registro | Registrar un cliente |
| POST   | /auth/login    | Iniciar sesión       |

### Productos

| Método | Ruta            | Descripción         |
| ------ | --------------- | ------------------- |
| GET    | /productos      | Listar productos    |
| GET    | /productos/\:id | Consultar detalle   |
| POST   | /productos      | Crear producto      |
| PUT    | /productos/\:id | Actualizar producto |
| DELETE | /productos/\:id | Eliminar producto   |

### Pedidos

| Método | Ruta                 | Descripción                         |
| ------ | -------------------- | ----------------------------------- |
| POST   | /pedidos             | Crear pedido                        |
| GET    | /pedidos/mis-pedidos | Consultar pedidos del cliente       |
| GET    | /pedidos             | Consultar todos los pedidos (admin) |
| PATCH  | /pedidos/\:id/estado | Actualizar estado del pedido        |

## 10. Seguridad y reglas de negocio

- Las contraseñas se almacenan utilizando bcryptjs.
- La autenticación utiliza JSON Web Tokens (JWT).
- Las rutas protegidas verifican el token de autenticación.
- Los permisos se controlan según el rol del usuario.
- Los clientes solamente pueden consultar sus propios pedidos.
- El administrador puede consultar y gestionar todos los pedidos.
- El backend calcula los totales utilizando los precios registrados en la base de datos.
- Al crear un pedido se descuenta el stock correspondiente.
- Se validan las cantidades y la disponibilidad de los productos.

## 11. Variables de entorno

El archivo `.env` contiene la configuración privada del proyecto.

Variables utilizadas:

- `MONGODB_URI`: cadena de conexión de MongoDB.
- `PORT`: puerto del servidor.
- `JWT_SECRET`: clave secreta para firmar los tokens.

El archivo `.env` no debe subirse al repositorio. Se incluye `.env.example` sin credenciales reales.

## 12. Repositorio y video

**Repositorio de GitHub:**

[https://github.com/sayuxsoul/TiendaOnline-FullStack](https://github.com/sayuxsoul/TiendaOnline-FullStack)

**Video de presentación:**

[PEGAR AQUÍ EL ENLACE DEL VIDEO DE YOUTUBE]

## 13. Documentación adicional

El proyecto incluye la carpeta `docs/` para almacenar documentación complementaria relacionada con el desarrollo y la estructura de la base de datos.

---

Proyecto Final de Programación Web — Full Stack.

Docente: Luis Soto.
