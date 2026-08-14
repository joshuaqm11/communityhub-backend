# CommunityHub — Backend

API REST construida con Express.js y MongoDB (Mongoose).

Este es uno de los 3 repositorios del proyecto **CommunityHub**:
- 🔧 `communityhub-backend` (este repo)
- 🎨 [`communityhub-frontend`](../communityhub-frontend) — Nuxt 4 / Vue 3
- ⚡ [`communityhub-lambda`](../communityhub-lambda) — AWS Lambda

> Actualiza los links de arriba con las URLs reales una vez creados los 3 repos remotos.

## Estado de esta entrega (Fase 1 — Backend completo)

✅ Conexión a MongoDB
✅ Modelos: `User`, `Event` (+`registeredCount`), `Category`, `Registration`, `Favorite`, `Notification` (+`event`)
✅ Autenticación completa con JWT: registro, login, usuario actual y logout
✅ Middleware de autenticación (`protect`) y autorización por rol (`authorize`)
✅ Manejo centralizado de errores (validaciones, duplicados, IDs inválidos)
✅ Usuarios: listado/consulta/edición/eliminación (admin), perfil propio, mis inscripciones, mis favoritos
✅ Categorías: CRUD completo (admin), bloqueo de borrado si hay actividades asociadas
✅ Actividades: CRUD completo con permisos de organizador, búsqueda/filtros/paginación, participantes
✅ Inscripciones: inscribirse/cancelar con control atómico de cupo y de duplicados
✅ Favoritos: marcar/quitar sin duplicados
✅ Notificaciones: listar, no leídas, marcar como leída (listas para ser alimentadas por la Lambda)
✅ Dashboard por rol (`/api/dashboard`) con datos reales (sin cifras inventadas)
✅ CORS restringido por `FRONTEND_URL`, cabeceras de seguridad con `helmet`
✅ Seeder de categorías (y admin opcional): `npm run seed`

⬜ Pendiente: integración con la Lambda de recordatorios (Fase 4), PWA en el frontend (Fase 3).

## Instalación

```bash
npm install
cp .env.example .env
# Completa MONGODB_URI, JWT_SECRET y FRONTEND_URL en .env
npm run seed   # crea las categorías iniciales (y un admin si configuraste SEED_ADMIN_EMAIL/PASSWORD)
npm run dev
```

Requiere una instancia de MongoDB corriendo (local o Atlas).

## Estructura

```
src/
├── config/
│   └── db.js
├── controllers/
│   ├── auth.controller.js
│   ├── users.controller.js
│   ├── events.controller.js
│   ├── categories.controller.js
│   ├── notifications.controller.js
│   └── dashboard.controller.js
├── middleware/
│   ├── auth.middleware.js   # protect (verifica JWT)
│   ├── role.middleware.js   # authorize(...roles)
│   └── error.middleware.js  # notFound + errorHandler
├── models/
│   ├── User.js
│   ├── Event.js             # incluye registeredCount
│   ├── Category.js
│   ├── Registration.js
│   ├── Favorite.js
│   └── Notification.js      # incluye event (ref)
├── routes/
│   ├── auth.routes.js
│   ├── users.routes.js
│   ├── events.routes.js
│   ├── categories.routes.js
│   ├── notifications.routes.js
│   └── dashboard.routes.js
├── services/
│   ├── events.service.js       # filtros, permisos de organizador, validación de categoría
│   ├── registrations.service.js # inscripción/cancelación con control de cupo
│   └── stats.service.js         # dashboards por rol
├── utils/
│   ├── generateToken.js
│   ├── ApiError.js
│   ├── catchAsync.js
│   ├── paginate.js
│   └── seed.js
├── app.js
└── server.js
```

## Endpoints disponibles

Ver documentación completa en [`../docs/API.md`](../docs/API.md).

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Registrar usuario | No |
| POST | `/api/auth/login` | Iniciar sesión | No |
| GET | `/api/auth/me` | Usuario actual | Sí |
| POST | `/api/auth/logout` | Cerrar sesión | Sí |
| GET/PUT/DELETE | `/api/users`, `/api/users/:id` | Gestión de usuarios | Admin (PUT también self) |
| GET | `/api/users/me/registrations`, `/api/users/me/favorites` | Mis inscripciones/favoritos | Sí |
| GET/POST/PUT/DELETE | `/api/categories`, `/api/categories/:id` | Categorías | Lectura pública, escritura Admin |
| GET/POST/PUT/DELETE | `/api/events`, `/api/events/:id` | CRUD de actividades | Lectura pública, escritura Organizer/Admin |
| GET | `/api/events/:id/participants` | Participantes de una actividad | Organizer (propio)/Admin |
| POST/DELETE | `/api/events/:id/register` | Inscripción/cancelación | Sí |
| POST/DELETE | `/api/events/:id/favorite` | Favoritos | Sí |
| GET/PATCH | `/api/notifications`, `/api/notifications/:id/read` | Notificaciones | Sí |
| GET | `/api/dashboard` | Dashboard según rol | Sí |
| GET | `/api/health` | Estado de la API | No |

## Modelo de roles

`User.role` acepta: `admin`, `organizer`, `user` (por defecto `user`). `authorize('admin')`, `authorize('organizer','admin')`, etc. protegen las rutas anteriores; además, en `events.service.js` (`assertCanModifyEvent`) se valida que un organizador solo pueda modificar/eliminar/ver participantes de **sus propias** actividades — la autorización real vive en el backend, no solo en el frontend.
