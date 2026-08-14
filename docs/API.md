# API — CommunityHub

Base URL local: `http://localhost:3000/api`

Todas las respuestas siguen el formato:

```json
{ "success": true, "data": { } }
```

o en caso de error:

```json
{ "success": false, "message": "descripción del error" }
```

## Auth

### POST /api/auth/register
Registra un nuevo usuario. Público.

**Body:**
```json
{
  "firstName": "Ana",
  "lastName": "Pérez",
  "email": "ana@example.com",
  "password": "contraseñaSegura123",
  "profilePicture": null
}
```

**201 Created:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "firstName": "Ana", "role": "user", "...": "..." },
    "token": "jwt.token.aqui"
  }
}
```

Errores: `400` (campos faltantes), `409` (correo ya registrado).

### POST /api/auth/login
Inicia sesión. Público.

**Body:**
```json
{ "email": "ana@example.com", "password": "contraseñaSegura123" }
```

**200 OK:** mismo formato que `register` (`user` + `token`).
Errores: `400` (campos faltantes), `401` (credenciales inválidas).

### GET /api/auth/me
Devuelve el usuario autenticado. Requiere header `Authorization: Bearer <token>`.

**200 OK:**
```json
{ "success": true, "data": { "user": { "id": "...", "email": "..." } } }
```

Errores: `401` (token faltante, inválido o expirado).

### POST /api/auth/logout
Requiere `Authorization: Bearer <token>`.

**200 OK:**
```json
{ "success": true, "message": "Sesión cerrada correctamente" }
```

## Users

Todas requieren `Authorization: Bearer <token>`.

### GET /api/users
Lista usuarios. Admin. Query params: `page`, `limit`, `role`, `search` (nombre/apellido/correo).

### GET /api/users/:id
Obtiene un usuario. Admin.

### PUT /api/users/:id
Actualiza `firstName`, `lastName`, `profilePicture`. Admin (puede editar a cualquiera y cambiar `role`) o el propio usuario sobre sí mismo (no puede cambiar su `role`).

Errores: `403` (sin permiso o intenta cambiar su propio rol sin ser admin), `404`.

### DELETE /api/users/:id
Elimina un usuario. Admin.

### GET /api/users/me/registrations
Mis inscripciones confirmadas (con el evento poblado). Cualquier usuario autenticado.

### GET /api/users/me/favorites
Mis actividades favoritas (con el evento poblado). Cualquier usuario autenticado.

## Categories

### GET /api/categories
Lista categorías. Público.

### GET /api/categories/:id
Obtiene una categoría. Público.

### POST /api/categories
Body: `{ "name": "...", "description": "..." }`. Admin. Errores: `400`, `409` (nombre duplicado).

### PUT /api/categories/:id
Admin. Errores: `404`, `409`.

### DELETE /api/categories/:id
Admin. Errores: `404`, `409` (si existen actividades usando la categoría).

## Events

### GET /api/events
Público. Query params: `page`, `limit`, `search` (texto libre en título/descripción), `category` (id), `date` (YYYY-MM-DD), `location`, `available` (`true`/`false`), `organizer` (id), `status` (`active`/`cancelled`/`finished`).

Ejemplo: `GET /api/events?category=<id>&available=true&search=javascript`

**200 OK:**
```json
{ "success": true, "data": { "events": [ ], "pagination": { "total": 0, "page": 1, "limit": 10, "pages": 1 } } }
```

### GET /api/events/:id
Público.

### POST /api/events
Organizer o Admin. Body: `title, description, category, date, time, location, capacity, image`. El `organizer` se asigna automáticamente al usuario autenticado.

Errores: `400` (título/fecha/ubicación/capacidad inválidos, categoría inexistente), `401`, `403`.

### PUT /api/events/:id
Organizer (solo si es su propia actividad) o Admin. Errores: `400` (capacidad menor a los ya inscritos), `403` (evento de otro organizador), `404`.

### DELETE /api/events/:id
Organizer (propio) o Admin. Elimina también las inscripciones y favoritos asociados a la actividad.

### GET /api/events/:id/participants
Organizer (propio) o Admin. Lista las inscripciones confirmadas con el usuario poblado.

## Registrations

### POST /api/events/:id/register
Privado. Valida: evento existe, está `active`, el usuario no está ya inscrito, hay cupo disponible.

Errores: `400` (evento no disponible), `404` (evento no existe), `409` (ya inscrito / sin cupo).

### DELETE /api/events/:id/register
Privado. Cancela la inscripción confirmada. Errores: `404` (no tiene inscripción activa).

## Favorites

### POST /api/events/:id/favorite
Privado. Errores: `404` (evento no existe), `409` (ya está en favoritos).

### DELETE /api/events/:id/favorite
Privado. Errores: `404` (no estaba en favoritos).

## Notifications

### GET /api/notifications
Privado. Query opcional `read=true|false`. Devuelve `notifications` y `unreadCount`.

### PATCH /api/notifications/:id/read
Privado. Marca como leída una notificación propia. Errores: `404`.

## Dashboard

### GET /api/dashboard
Privado. Devuelve datos distintos según `req.user.role`:
- `user`: `upcomingEvents`, `myRegistrations`, `favorites`, `history`, `notifications`, `unreadNotifications`.
- `organizer`: `myEvents`, `upcomingEvents`, `cancelledEvents`, `totalParticipants`, `availability`.
- `admin`: `totalUsers`, `totalOrganizers`, `totalEvents`, `totalRegistrations`, `activeEvents`, `finishedEvents` (todos calculados en tiempo real contra MongoDB).
