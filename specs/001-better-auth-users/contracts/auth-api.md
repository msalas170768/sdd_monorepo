# API Contract: Autenticación y Usuarios

**Feature**: 001-better-auth-users
**Date**: 2026-05-02
**Base path**: `/api/auth`

> Todos los endpoints son manejados por el handler de Better-Auth montado en Express.
> El handler procesa cookies `httpOnly` automáticamente para sesiones.

---

## POST /api/auth/sign-up/email

Registra un nuevo usuario con email y contraseña.

**Request**

```json
{
  "name": "string (required)",
  "email": "string (required, formato email)",
  "password": "string (required, mínimo 8 caracteres)"
}
```

**Response 200 — Registro exitoso**

```json
{
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "emailVerified": false,
    "role": "user",
    "createdAt": "ISO 8601"
  }
}
```

**Response 422 — Email ya registrado**

```json
{ "code": "USER_ALREADY_EXISTS", "message": "string" }
```

**Response 400 — Datos inválidos**

```json
{ "code": "VALIDATION_ERROR", "message": "string" }
```

---

## POST /api/auth/sign-in/email

Inicia sesión y crea una sesión activa. Retorna cookie `better-auth.session_token`.

**Request**

```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Response 200 — Sesión creada**

```json
{
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "emailVerified": true,
    "role": "user" | "admin",
    "createdAt": "ISO 8601"
  },
  "session": {
    "id": "string",
    "token": "string",
    "expiresAt": "ISO 8601"
  }
}
```

**Response 401 — Credenciales incorrectas**

```json
{ "code": "INVALID_CREDENTIALS", "message": "string" }
```

**Response 403 — Email no verificado**

```json
{ "code": "EMAIL_NOT_VERIFIED", "message": "string" }
```

---

## POST /api/auth/sign-out

Invalida la sesión actual del usuario autenticado.

**Request**: Sin body. Requiere cookie de sesión válida.

**Response 200**

```json
{ "success": true }
```

**Response 401 — Sin sesión activa**

```json
{ "code": "UNAUTHORIZED", "message": "string" }
```

---

## GET /api/auth/get-session

Retorna la sesión activa y el usuario autenticado.

**Request**: Sin body. Requiere cookie de sesión válida.

**Response 200 — Sesión válida**

```json
{
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "emailVerified": true,
    "role": "user" | "admin",
    "createdAt": "ISO 8601"
  },
  "session": {
    "id": "string",
    "token": "string",
    "expiresAt": "ISO 8601"
  }
}
```

**Response 401 — Sin sesión o expirada**

```json
null
```

---

## POST /api/auth/send-verification-email

Reenvía el email de verificación al usuario.

**Request**

```json
{ "email": "string (required)" }
```

**Response 200**

```json
{ "success": true }
```

---

## POST /api/auth/verify-email

Verifica el email del usuario usando el token recibido.

**Request**

```json
{ "token": "string (required)" }
```

**Response 200**

```json
{ "user": { "id": "string", "emailVerified": true } }
```

**Response 400 — Token inválido o expirado**

```json
{ "code": "INVALID_TOKEN", "message": "string" }
```

---

## POST /api/auth/admin/set-role

Asigna un rol a un usuario. Requiere que el solicitante tenga rol `admin`.

**Request**

```json
{
  "userId": "string (required)",
  "role": "user" | "admin"
}
```

**Response 200**

```json
{ "user": { "id": "string", "role": "user" | "admin" } }
```

**Response 403 — Solicitante sin rol admin**

```json
{ "code": "FORBIDDEN", "message": "string" }
```

---

## Notas de Seguridad

- Las cookies de sesión son `httpOnly`, `Secure` (en producción) y `SameSite=Lax`.
- Los tokens de sesión son opacos (no JWT); no contienen datos descodificables.
- Las contraseñas nunca se retornan en ninguna respuesta.
- Los errores de autenticación usan mensajes genéricos para no revelar si el email existe.
