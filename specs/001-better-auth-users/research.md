# Research: Módulo de Usuarios (Better-Auth)

**Feature**: 001-better-auth-users
**Date**: 2026-05-02

---

## Decisión 1: Integración de Better-Auth con Prisma

**Decision**: Usar el adaptador oficial `better-auth/adapters/prisma` con modelos Prisma
que respeten los nombres de tabla esperados por Better-Auth.

**Rationale**: Better-Auth provee un adaptador Prisma de primera clase que mapea
automáticamente sus operaciones internas a los modelos del esquema. No requiere SQL
manual ni configuración de ORM adicional.

**Alternatives considered**:
- Adaptador Drizzle: descartado, el proyecto ya define PostgreSQL + Prisma en la constitución.
- Adaptador nativo/SQL: descartado, agrega complejidad innecesaria.

---

## Decisión 2: Modelos Prisma requeridos por Better-Auth

**Decision**: El adaptador Prisma de Better-Auth requiere cuatro modelos con los siguientes
campos mínimos:

| Modelo | Campos obligatorios |
|--------|---------------------|
| `User` | id, name, email (unique), emailVerified, image?, createdAt, updatedAt |
| `Session` | id, expiresAt, token (unique), createdAt, updatedAt, ipAddress?, userAgent?, userId |
| `Account` | id, accountId, providerId, userId, accessToken?, refreshToken?, idToken?, accessTokenExpiresAt?, refreshTokenExpiresAt?, scope?, password?, createdAt, updatedAt |
| `Verification` | id, identifier, value, expiresAt, createdAt?, updatedAt? |

Los nombres de modelo en Prisma son PascalCase; Better-Auth los resuelve a sus tablas
PostgreSQL en snake_case automáticamente.

**Rationale**: Usar los modelos canónicos de Better-Auth garantiza compatibilidad con
todas las versiones del adaptador y con los plugins oficiales (admin, email-otp, etc.).

---

## Decisión 3: Gestión de Roles

**Decision**: Añadir un campo `role` de tipo `String` con valor por defecto `"user"`
directamente al modelo `User`. Better-Auth lo recoge automáticamente cuando se
configura el plugin `admin`.

**Rationale**: Los roles de esta fase son estáticos (`user`, `admin`). Un modelo
dedicado de roles sería over-engineering para dos valores fijos. El plugin `admin`
de Better-Auth ya provee las utilidades de asignación y verificación de rol.

**Alternatives considered**:
- Tabla `Role` independiente: descartada para esta fase (complejidad injustificada con roles estáticos).
- Enum Prisma para roles: válido, pero `String` con validación en la capa de aplicación
  es más flexible si se añaden roles en el futuro sin migración de enum.

---

## Decisión 4: Ubicación en Arquitectura Hexagonal

**Decision**:
- `Domain`: entidades `User`, `Session`, interfaces `IUserRepository`, `ISessionRepository`.
- `Application`: casos de uso `RegisterUser`, `LoginUser`, `LogoutUser`, `AssignRole`.
- `Infrastructure`: adaptador Better-Auth en Express, repositorios Prisma.

**Rationale**: Better-Auth actúa como un adaptador de infraestructura. La lógica de negocio
(validar registro, verificar acceso por rol) permanece en Domain/Application, sin acoplamiento
directo a la librería.

---

## Decisión 5: Tipos compartidos (`packages/shared`)

**Decision**: Exportar desde `packages/shared`:
- Tipo `UserRole` (`"user" | "admin"`)
- Interface `AuthUser` (campos públicos del usuario, sin password ni tokens)
- Interface `SessionInfo` (token, expiresAt, userId)

**Rationale**: El frontend necesita estos tipos para tipar respuestas de la API y
formularios. Definirlos en `packages/shared` evita duplicación y mantiene un único
contrato entre capas, cumpliendo el Principio III de la Constitución.

---

## Decisión 6: Endpoints REST

**Decision**: Better-Auth expone un handler en Express via `toNodeHandler(auth)` que
procesa todas las rutas bajo `/api/auth/**`. No se implementan endpoints manualmente;
se monta el handler y se configuran los plugins.

Rutas expuestas automáticamente:
- `POST /api/auth/sign-up/email`
- `POST /api/auth/sign-in/email`
- `POST /api/auth/sign-out`
- `GET  /api/auth/get-session`
- `POST /api/auth/verify-email`
- `POST /api/auth/send-verification-email`
- `POST /api/auth/admin/set-role` (requiere plugin admin)

**Rationale**: Delegar el routing de auth a Better-Auth reduce código boilerplate y
garantiza correcta implementación de seguridad (CSRF, cookie flags, etc.).
