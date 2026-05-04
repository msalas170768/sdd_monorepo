# Data Model: Módulo de Usuarios (Better-Auth)

**Feature**: 001-better-auth-users
**Date**: 2026-05-02

---

## Entidades del Dominio

### User

Identidad central del sistema. Un usuario tiene exactamente un rol activo.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | String | PK, CUID | Identificador único |
| name | String | NOT NULL | Nombre visible del usuario |
| email | String | NOT NULL, UNIQUE | Email usado para autenticación |
| emailVerified | Boolean | NOT NULL, default false | Si el email fue verificado |
| image | String | NULLABLE | URL del avatar |
| role | String | NOT NULL, default "user" | Rol asignado: `"user"` o `"admin"` |
| createdAt | DateTime | NOT NULL, default now() | Fecha de creación |
| updatedAt | DateTime | NOT NULL, @updatedAt | Última modificación |

**Relaciones**: un User tiene muchas Session, muchas Account, y ninguna o una Verification activa.

---

### Session

Sesión autenticada activa. Cada inicio de sesión crea una nueva Session independiente.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | String | PK, CUID | Identificador único |
| expiresAt | DateTime | NOT NULL | Fecha y hora de expiración |
| token | String | NOT NULL, UNIQUE | Token opaco de sesión |
| createdAt | DateTime | NOT NULL, default now() | Fecha de creación |
| updatedAt | DateTime | NOT NULL, @updatedAt | Última modificación |
| ipAddress | String | NULLABLE | IP de origen de la sesión |
| userAgent | String | NULLABLE | User-Agent del cliente |
| userId | String | FK → User.id | Propietario de la sesión |

**Reglas de integridad**: al eliminar un User, todas sus Sessions se eliminan en cascada.

---

### Account

Vínculo entre un User y un proveedor de identidad. Permite múltiples proveedores por usuario.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | String | PK, CUID | Identificador único |
| accountId | String | NOT NULL | ID del usuario en el proveedor |
| providerId | String | NOT NULL | Identificador del proveedor (e.g., "credential") |
| userId | String | FK → User.id | Usuario vinculado |
| accessToken | String | NULLABLE | Token de acceso OAuth |
| refreshToken | String | NULLABLE | Token de refresco OAuth |
| idToken | String | NULLABLE | ID token JWT OAuth |
| accessTokenExpiresAt | DateTime | NULLABLE | Expiración del access token |
| refreshTokenExpiresAt | DateTime | NULLABLE | Expiración del refresh token |
| scope | String | NULLABLE | Scopes OAuth concedidos |
| password | String | NULLABLE | Hash bcrypt (solo para providerId="credential") |
| createdAt | DateTime | NOT NULL, default now() | Fecha de creación |
| updatedAt | DateTime | NOT NULL, @updatedAt | Última modificación |

**Reglas de integridad**: al eliminar un User, todas sus Account se eliminan en cascada.

---

### Verification

Token de uso único para verificación de email o recuperación de contraseña.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | String | PK, CUID | Identificador único |
| identifier | String | NOT NULL | Email o identificador al que aplica |
| value | String | NOT NULL | Token de verificación |
| expiresAt | DateTime | NOT NULL | Fecha de expiración del token |
| createdAt | DateTime | NULLABLE, default now() | Fecha de creación |
| updatedAt | DateTime | NULLABLE, @updatedAt | Última modificación |

---

## Esquema Prisma

```prisma
model User {
  id            String    @id @default(cuid())
  name          String
  email         String    @unique
  emailVerified Boolean   @default(false)
  image         String?
  role          String    @default("user")
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  sessions  Session[]
  accounts  Account[]

  @@map("users")
}

model Session {
  id        String   @id @default(cuid())
  expiresAt DateTime
  token     String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  ipAddress String?
  userAgent String?
  userId    String

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model Account {
  id                    String    @id @default(cuid())
  accountId             String
  providerId            String
  userId                String
  accessToken           String?
  refreshToken          String?
  idToken               String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  password              String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("accounts")
}

model Verification {
  id         String    @id @default(cuid())
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime? @default(now())
  updatedAt  DateTime? @updatedAt

  @@map("verifications")
}
```

---

## Tipos Compartidos (`packages/shared`)

```typescript
// Roles disponibles en el sistema
export type UserRole = "user" | "admin";

// Perfil público del usuario (sin datos sensibles)
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  role: UserRole;
  createdAt: Date;
}

// Información de sesión activa
export interface SessionInfo {
  token: string;
  expiresAt: Date;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
}
```

---

## Diagrama de Relaciones

```
User (1) ──── (N) Session
User (1) ──── (N) Account
User (1) ──── (N) Verification  [por identifier=email]
```

- Eliminación de User → CASCADE en Session y Account.
- Verification no tiene FK a User (se vincula por `identifier` = email).
