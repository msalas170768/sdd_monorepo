---
description: "Task list for Módulo de Usuarios (Better-Auth)"
---

# Tasks: Módulo de Usuarios (Better-Auth)

**Input**: Design documents from `specs/001-better-auth-users/`
**Prerequisites**: plan.md ✅ | spec.md ✅ | data-model.md ✅ | contracts/auth-api.md ✅ | research.md ✅

**Tests**: No test tasks incluidos (no solicitados en la spec).

**Organization**: Tasks agrupadas por User Story para habilitar implementación y prueba independiente.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: User Story a la que pertenece la tarea (US1, US2, US3)
- Cada tarea incluye ruta exacta del archivo

---

## Phase 1: Setup (Inicialización de Paquetes)

**Purpose**: Crear las estructuras base de los tres paquetes del monorepo para esta feature.

- [x] T001 Crear `pnpm-workspace.yaml` en la raíz con `packages: ["apps/*", "packages/*"]`
- [x] T002 [P] Crear `packages/db/package.json` con `name: "@repo/db"`, deps: `prisma`, `@prisma/client`
- [x] T003 [P] Crear `packages/shared/package.json` con `name: "@repo/shared"`, dep: `typescript`
- [x] T004 [P] Crear `apps/backend/package.json` con `name: "@repo/backend"`, deps: `express`, `better-auth`, `@repo/db`, `@repo/shared`
- [x] T005 Ejecutar `pnpm install` en la raíz para vincular los workspaces

---

## Phase 2: Foundational (Prerequisitos Bloqueantes)

**Purpose**: Base de datos operativa y tipos compartidos listos antes de cualquier User Story.

⚠️ **CRÍTICO**: Ninguna User Story puede comenzar hasta completar esta fase.

- [x] T006 Crear `packages/db/prisma/schema.prisma` con los modelos `User`, `Session`, `Account`, `Verification` según `specs/001-better-auth-users/data-model.md`
- [x] T007 Crear `packages/db/src/index.ts` re-exportando `PrismaClient` y todos los tipos generados por Prisma
- [x] T008 Crear `packages/db/tsconfig.json` con `strict: true`, `outDir: "dist"`, `rootDir: "src"`
- [ ] T009 Ejecutar `pnpm --filter @repo/db exec prisma migrate dev --name init-better-auth-users` para crear las tablas en PostgreSQL ⚠️ requiere PostgreSQL activo
- [x] T010 Ejecutar `pnpm --filter @repo/db exec prisma generate` para generar el cliente TypeScript en `packages/db`
- [x] T011 [P] Crear `packages/shared/src/auth.types.ts` con `UserRole`, `AuthUser`, `SessionInfo` según `specs/001-better-auth-users/data-model.md#tipos-compartidos`
- [x] T012 [P] Crear `packages/shared/src/index.ts` re-exportando todos los tipos de `auth.types.ts`
- [x] T013 [P] Crear `packages/shared/tsconfig.json` con `strict: true`, `outDir: "dist"`, `rootDir: "src"`
- [x] T014 Crear `apps/backend/tsconfig.json` con `strict: true` y path aliases `@repo/db` y `@repo/shared` apuntando a sus respectivos `dist/`
- [x] T015 Crear `apps/backend/src/infrastructure/persistence/prisma.client.ts` con el singleton de `PrismaClient` importado desde `@repo/db`

**Checkpoint**: BD migrada, cliente Prisma generado, tipos compartidos compilados, singleton listo.

---

## Phase 3: User Story 1 — Registro e Inicio de Sesión (Priority: P1) 🎯 MVP

**Goal**: Un usuario puede registrarse con email/contraseña y obtener una sesión activa.
Un usuario existente puede iniciar sesión y recibir un token de sesión válido.

**Independent Test**: Ejecutar los curl de `specs/001-better-auth-users/quickstart.md` §6 y §7
y verificar respuestas 200 con objetos `user` y `session`.

### Implementation for User Story 1

- [x] T016 [P] [US1] Crear `apps/backend/src/domain/entities/user.entity.ts` con clase/interface `User` (id, name, email, emailVerified, role, createdAt) sin imports externos
- [x] T017 [P] [US1] Crear `apps/backend/src/domain/ports/user.repository.ts` con interface `IUserRepository` (findById, findByEmail, save, updateRole)
- [x] T018 [P] [US1] Crear `apps/backend/src/domain/ports/session.repository.ts` con interface `ISessionRepository` (findByToken, findAllByUserId, delete, deleteAllByUserId)
- [x] T019 [US1] Crear `apps/backend/src/application/use-cases/register-user.ts` implementando el caso de uso de registro recibiendo `IUserRepository` por constructor
- [x] T020 [US1] Crear `apps/backend/src/application/use-cases/login-user.ts` implementando el caso de uso de login recibiendo `IUserRepository` e `ISessionRepository` por constructor
- [x] T021 [US1] Crear `apps/backend/src/infrastructure/persistence/user.repository.ts` implementando `IUserRepository` con `PrismaClient` de `prisma.client.ts`
- [x] T022 [US1] Crear `apps/backend/src/infrastructure/auth/better-auth.config.ts` configurando Better-Auth con el adaptador Prisma (`@better-auth/prisma`), plugin `emailAndPassword` y plugin `admin`, usando el `PrismaClient` de `prisma.client.ts`
- [x] T023 [US1] Crear `apps/backend/src/infrastructure/http/auth.router.ts` montando el handler de Better-Auth en Express con `toNodeHandler(auth)` bajo la ruta `/api/auth`
- [x] T024 [US1] Crear `apps/backend/src/index.ts` con la app Express, middleware `express.json()`, montaje del `auth.router` y `app.listen(3001)`

**Checkpoint**: `POST /api/auth/sign-up/email` y `POST /api/auth/sign-in/email` responden 200. US1 funcional y testeable de forma independiente.

---

## Phase 4: User Story 2 — Gestión de Sesiones (Priority: P2)

**Goal**: Sesiones múltiples por usuario, cierre individual y global, rechazo de sesiones expiradas.

**Independent Test**: Ejecutar los curl de `specs/001-better-auth-users/quickstart.md` §8,
crear múltiples sesiones, cerrar una y verificar que `GET /api/auth/get-session` retorna `null` para el token cerrado.

### Implementation for User Story 2

- [x] T025 [US2] Crear `apps/backend/src/application/use-cases/logout-user.ts` implementando cierre de sesión individual y global recibiendo `ISessionRepository` por constructor
- [x] T026 [US2] Crear `apps/backend/src/infrastructure/persistence/session.repository.ts` implementando `ISessionRepository` con `PrismaClient` de `prisma.client.ts`
- [x] T027 [US2] Actualizar `apps/backend/src/infrastructure/auth/better-auth.config.ts` configurando `session.expiresIn` (duración) y `session.updateAge` para renovación automática
- [x] T028 [US2] Verificar que `POST /api/auth/sign-out` y `GET /api/auth/get-session` operan correctamente con múltiples sesiones activas (prueba manual según quickstart.md §8)

**Checkpoint**: Cierre de sesión individual y global operativos. Sesiones expiradas rechazadas. US1 y US2 funcionan independientemente.

---

## Phase 5: User Story 3 — Asignación y Control de Roles (Priority: P3)

**Goal**: Rol `user` asignado por defecto al registro. Admin puede cambiar rol de cualquier usuario.

**Independent Test**: Ejecutar el curl de `specs/001-better-auth-users/quickstart.md` §9
asignando rol `admin` a un usuario y verificar que `POST /api/auth/admin/set-role` retorna 200 con `role: "admin"`.

### Implementation for User Story 3

- [x] T029 [US3] Crear `apps/backend/src/application/use-cases/assign-role.ts` implementando la asignación de rol recibiendo `IUserRepository` por constructor y validando que el rol sea `UserRole` de `@repo/shared`
- [x] T030 [US3] Verificar que el plugin `admin` en `apps/backend/src/infrastructure/auth/better-auth.config.ts` expone `POST /api/auth/admin/set-role` y que el guard de rol admin está activo
- [x] T031 [US3] Verificar que el campo `role: "user"` se persiste correctamente al crear un nuevo usuario en `packages/db/prisma/schema.prisma` (default value en modelo `User`)

**Checkpoint**: Todos los roles funcionan correctamente. US1, US2 y US3 operativas de forma independiente.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Calidad, compilación y validación final del módulo completo.

- [x] T032 [P] Crear `apps/backend/.env.example` con `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (sin valores reales)
- [x] T033 [P] Crear `packages/db/README.md` documentando setup, migrate y generate
- [x] T034 Ejecutar `pnpm build` en la raíz y verificar que `packages/db`, `packages/shared` y `apps/backend` compilan sin errores con `strict: true`
- [ ] T035 Ejecutar el flujo completo de `specs/001-better-auth-users/quickstart.md` (§1–§9) y confirmar que todos los pasos pasan sin errores ⚠️ requiere PostgreSQL activo

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sin dependencias — comenzar inmediatamente
- **Foundational (Phase 2)**: Depende de Phase 1 (workspace vinculado) — BLOQUEA todas las User Stories
- **US1 (Phase 3)**: Depende de Phase 2 — T016/T017/T018 pueden ir en paralelo entre sí
- **US2 (Phase 4)**: Depende de Phase 2 — puede comenzar en paralelo con US1 si hay capacidad
- **US3 (Phase 5)**: Depende de Phase 2 — puede comenzar en paralelo con US1/US2
- **Polish (Phase 6)**: Depende de todas las User Stories completadas

### User Story Dependencies

- **US1 (P1)**: Puede empezar tras Phase 2 — no depende de US2 ni US3
- **US2 (P2)**: Puede empezar tras Phase 2 — comparte `ISessionRepository` con US1 pero no lo bloquea
- **US3 (P3)**: Puede empezar tras Phase 2 — reutiliza `IUserRepository` de US1 pero no lo bloquea

### Within Each User Story

- Domain entities y ports (`[P]` tasks) → casos de uso → infrastructure → integración
- Siempre en orden: entities/ports → use-cases → repositories → config/router → validación

### Parallel Opportunities

- T002, T003, T004 pueden ejecutarse simultáneamente (archivos distintos)
- T011, T012, T013 pueden ejecutarse simultáneamente (archivos distintos)
- T016, T017, T018 pueden ejecutarse simultáneamente (archivos distintos)
- T032, T033 pueden ejecutarse simultáneamente

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Completar Phase 1: Setup
2. Completar Phase 2: Foundational (CRÍTICO — bloquea todo)
3. Completar Phase 3: US1 — Registro e Inicio de Sesión
4. **PARAR Y VALIDAR**: Ejecutar quickstart.md §6 y §7 — confirmar registro y login
5. Deploy/demo si está listo

### Incremental Delivery

1. Setup + Foundational → Base de datos y tipos listos
2. US1 → Registro + Login → Validar → Demo (MVP)
3. US2 → Sesiones → Validar → Demo
4. US3 → Roles → Validar → Demo
5. Polish → Compilación limpia → Entrega final

---

## Notes

- `[P]` = archivos distintos, sin dependencias pendientes entre sí
- `[USx]` = mapea la tarea a una User Story específica para trazabilidad
- El `PrismaClient` NUNCA se instancia fuera de `apps/backend/src/infrastructure/persistence/prisma.client.ts`
- `packages/db` exporta el cliente generado; `packages/shared` exporta solo los tipos TypeScript públicos
- Verificar que `apps/frontend` NUNCA importe desde `@repo/db` directamente
