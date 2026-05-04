# Quickstart: Módulo de Usuarios (Better-Auth)

**Feature**: 001-better-auth-users
**Date**: 2026-05-02

---

## Prerrequisitos

- Node.js 20+
- pnpm instalado globalmente
- PostgreSQL corriendo en `localhost:5432`
- Archivo `.env` en `apps/backend/` con `DATABASE_URL` y `BETTER_AUTH_SECRET`

---

## 1. Instalar dependencias

```bash
pnpm install
```

Better-Auth y sus dependencias se instalan en `apps/backend`.

---

## 2. Configurar variables de entorno

Crear `apps/backend/.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/sdd_db"
BETTER_AUTH_SECRET="un-secreto-seguro-de-32-caracteres-minimo"
BETTER_AUTH_URL="http://localhost:3001"
```

---

## 3. Aplicar el esquema de base de datos

```bash
pnpm db:generate          # Genera el cliente Prisma
cd apps/backend
npx prisma migrate dev --name init-better-auth-users
```

Esto crea las tablas `users`, `sessions`, `accounts` y `verifications` en PostgreSQL.

---

## 4. Verificar tablas creadas

```bash
cd apps/backend
npx prisma studio
```

Navega a `http://localhost:5555` y confirma que existen las cuatro tablas con sus campos.

---

## 5. Iniciar el servidor de desarrollo

```bash
pnpm dev
```

El backend estará disponible en `http://localhost:3001`.

---

## 6. Probar registro de usuario

```bash
curl -X POST http://localhost:3001/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

**Respuesta esperada**: `200` con el objeto `user` y `emailVerified: false`.

---

## 7. Probar inicio de sesión

```bash
curl -X POST http://localhost:3001/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Respuesta esperada**: `200` con objeto `user` y `session`. La cookie de sesión queda en `cookies.txt`.

---

## 8. Verificar sesión activa

```bash
curl http://localhost:3001/api/auth/get-session \
  -b cookies.txt
```

**Respuesta esperada**: `200` con `user` y `session` del usuario autenticado.

---

## 9. Asignar rol admin (prueba de roles)

Primero obtén el `userId` del paso 6. Luego con una sesión de admin activa:

```bash
curl -X POST http://localhost:3001/api/auth/admin/set-role \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"userId":"<userId>","role":"admin"}'
```

**Respuesta esperada**: `200` con `user.role: "admin"`.

---

## Solución de problemas comunes

| Error | Causa probable | Solución |
|-------|---------------|----------|
| `P1001: Can't reach database` | PostgreSQL no está corriendo | Iniciar PostgreSQL |
| `BETTER_AUTH_SECRET not set` | Variable de entorno faltante | Revisar `.env` |
| `EMAIL_NOT_VERIFIED` en sign-in | Email no verificado | Usar `send-verification-email` |
| `403` en set-role | Sesión sin rol admin | Asignar rol admin directamente en BD para el primer admin |
