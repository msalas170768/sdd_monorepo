# Implementation Plan: Módulo de Usuarios (Better-Auth)

**Branch**: `001-better-auth-users` | **Date**: 2026-05-02 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-better-auth-users/spec.md`

## Summary

Implementar el módulo de autenticación y usuarios usando Better-Auth con el adaptador
Prisma sobre PostgreSQL. El módulo cubre registro, login, gestión de sesiones y asignación
de roles estáticos (`user`/`admin`). Better-Auth actúa como adaptador de infraestructura;
la lógica de dominio queda desacoplada en entidades y puertos propios.

## Technical Context

**Language/Version**: TypeScript 5.x (Node.js 20+)
**Primary Dependencies**: better-auth, @better-auth/prisma, @prisma/client, express, @repo/db (paquete local)
**Storage**: PostgreSQL via Prisma ORM
**Testing**: Vitest (unitario) + supertest (integración HTTP)
**Target Platform**: Node.js server (Linux/Windows)
**Project Type**: Web service — backend de monorepo (apps/backend)
**Performance Goals**: Resolución de sesión en <100ms p95; registro completable en <2s
**Constraints**: Prisma solo en Infrastructure; strict TypeScript; cookies httpOnly
**Scale/Scope**: <10k usuarios concurrentes en fase inicial

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Estado | Notas |
|-----------|--------|-------|
| I. Arquitectura del Monorepo | ✅ PASS | Código en `apps/backend/`, esquema Prisma en `packages/db/`, tipos públicos en `packages/shared/` |
| II. Backend Hexagonal (NON-NEGOTIABLE) | ✅ PASS | Better-Auth en Infrastructure; entidades y puertos en Domain; casos de uso en Application; PrismaClient importado de `@repo/db`, instanciado solo en `infrastructure/persistence/` |
| III. Frontend Next.js | ✅ N/A | Feature solo backend; frontend consumirá tipos de `packages/shared` |
| IV. Spec-Driven Development (NON-NEGOTIABLE) | ✅ PASS | Spec aprobada en `specs/001-better-auth-users/spec.md` antes de implementar |
| V. Acuerdos de Calidad | ✅ PASS | `strict: true` requerido; Conventional Commits; PR validada contra spec |

**Post-design re-check**: ✅ Todos los gates siguen en PASS tras definir data-model y contratos.

## Project Structure

### Documentation (this feature)

```text
specs/001-better-auth-users/
├── plan.md              # Este archivo
├── spec.md              # Especificación funcional
├── research.md          # Decisiones técnicas Phase 0
├── data-model.md        # Esquema Prisma y tipos compartidos
├── quickstart.md        # Guía de setup y prueba local
├── contracts/
│   └── auth-api.md      # Contratos REST de autenticación
└── tasks.md             # Generado por /speckit-tasks (pendiente)
```

### Source Code

```text
packages/db/                           ← NUEVO: paquete compartido de base de datos
├── prisma/
│   └── schema.prisma                  # Modelos User, Session, Account, Verification
├── src/
│   └── index.ts                       # Re-exporta PrismaClient y tipos generados
└── package.json                       # name: "@repo/db"

packages/shared/
└── src/
    └── auth.types.ts                  # UserRole, AuthUser, SessionInfo

apps/backend/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   └── user.entity.ts         # Entidad User (sin deps externas)
│   │   └── ports/
│   │       ├── user.repository.ts     # Interface IUserRepository
│   │       └── session.repository.ts  # Interface ISessionRepository
│   ├── application/
│   │   └── use-cases/
│   │       ├── register-user.ts       # Caso de uso: registro
│   │       ├── login-user.ts          # Caso de uso: login
│   │       ├── logout-user.ts         # Caso de uso: logout
│   │       └── assign-role.ts         # Caso de uso: asignación de rol
│   └── infrastructure/
│       ├── auth/
│       │   └── better-auth.config.ts  # Configuración Better-Auth + adaptador @repo/db
│       ├── http/
│       │   └── auth.router.ts         # Montaje del handler Better-Auth en Express
│       └── persistence/
│           ├── prisma.client.ts       # Singleton: importa PrismaClient de @repo/db
│           ├── user.repository.ts     # Implementación Prisma de IUserRepository
│           └── session.repository.ts  # Implementación Prisma de ISessionRepository
└── .env                               # DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL
```

**Structure Decision**: El esquema Prisma y el cliente generado viven en `packages/db`
(`@repo/db`). Esto permite que cualquier paquete del monorepo con ejecución server-side
(ej. Next.js API Routes o Server Actions en el futuro) importe el cliente sin duplicar
el schema. El frontend browser nunca importa `@repo/db` directamente. El PrismaClient
se instancia únicamente en `apps/backend/infrastructure/persistence/prisma.client.ts`,
preservando el Principio II de la Constitución.

## Complexity Tracking

> Sin violaciones a la constitución — sección vacía.
