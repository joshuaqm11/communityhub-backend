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

## Próximos endpoints (siguientes entregas)

Users, Events (CRUD), Registrations, Favorites — ver la sección "15. API REST" del documento del proyecto para el listado completo.
