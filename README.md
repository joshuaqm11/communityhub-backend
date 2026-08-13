# CommunityHub — Backend

API REST construida con Express.js y MongoDB (Mongoose).

Este es uno de los 3 repositorios del proyecto **CommunityHub**:
- 🔧 `communityhub-backend` (este repo)
- 🎨 [`communityhub-frontend`](../communityhub-frontend) — Nuxt 4 / Vue 3
- ⚡ [`communityhub-lambda`](../communityhub-lambda) — AWS Lambda

> Actualiza los links de arriba con las URLs reales una vez creados los 3 repos remotos.

## Estado de esta entrega

✅ Conexión a MongoDB
✅ Modelos iniciales: `User`, `Event`, `Category`, `Registration`, `Favorite`, `Notification`
✅ Autenticación completa con JWT: registro, login, usuario actual y logout
✅ Middleware de autenticación (`protect`) y autorización por rol (`authorize`)
✅ Manejo centralizado de errores (validaciones, duplicados, IDs inválidos)

⬜ Pendiente (próximas entregas): CRUD de eventos, inscripciones, favoritos, dashboard, búsqueda/filtros.

## Instalación

```bash
npm install
cp .env.example .env
# Completa MONGODB_URI y JWT_SECRET en .env
npm run dev
```

Requiere una instancia de MongoDB corriendo (local o Atlas).

## Estructura

```
src/
├── config/
│   └── db.js              # Conexión a MongoDB
├── controllers/
│   └── auth.controller.js # register, login, getMe, logout
├── middleware/
│   ├── auth.middleware.js   # protect (verifica JWT)
│   ├── role.middleware.js   # authorize(...roles)
│   └── error.middleware.js  # notFound + errorHandler
├── models/
│   ├── User.js
│   ├── Event.js
│   ├── Category.js
│   ├── Registration.js
│   ├── Favorite.js
│   └── Notification.js
├── routes/
│   └── auth.routes.js
├── utils/
│   ├── generateToken.js
│   └── ApiError.js
├── app.js                 # Configuración de Express
└── server.js               # Punto de entrada
```

## Endpoints disponibles

Ver documentación completa en [`../docs/API.md`](../docs/API.md).

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Registrar usuario | No |
| POST | `/api/auth/login` | Iniciar sesión | No |
| GET | `/api/auth/me` | Usuario actual | Sí (Bearer token) |
| POST | `/api/auth/logout` | Cerrar sesión | Sí (Bearer token) |
| GET | `/api/health` | Estado de la API | No |

## Modelo de roles

`User.role` acepta: `admin`, `organizer`, `user` (por defecto `user`). El middleware `authorize('admin', 'organizer')` se usará en las próximas entregas para proteger los endpoints de eventos.
