# Arquitectura del Sistema

**Proyecto**: SDD_MONOREPO
**Última actualización**: 2026-05-02

---

## Visión de Alto Nivel

```
┌─────────────────────────────────────────────────────────┐
│                     sdd_monorepo                        │
│                                                         │
│  ┌──────────────────┐      ┌────────────────────────┐  │
│  │  apps/frontend   │      │    apps/backend        │  │
│  │  (Next.js)       │─────▶│    (Express)           │  │
│  │                  │ HTTP │                        │  │
│  │  App Router      │      │  Domain                │  │
│  │  React Query     │      │  Application           │  │
│  │  Zod (shared)    │      │  Infrastructure        │  │
│  └──────────────────┘      └──────────┬─────────────┘  │
│                                       │ Prisma          │
│  ┌──────────────────┐      ┌──────────▼─────────────┐  │
│  │ packages/shared  │      │    PostgreSQL           │  │
│  │  Tipos + Zod     │      │                        │  │
│  └──────────────────┘      └────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## Backend: Arquitectura Hexagonal

```
src/
├── domain/              ← Núcleo: entidades + puertos (interfaces)
│   ├── entities/        ← Modelos de dominio puros
│   └── ports/           ← Contratos (IUserRepository, etc.)
├── application/         ← Casos de uso
│   └── use-cases/       ← Orquesta domain sin conocer infraestructura
└── infrastructure/      ← Adaptadores concretos
    ├── http/            ← Routers Express
    ├── persistence/     ← Implementaciones Prisma de los puertos
    └── external/        ← Clientes de terceros
```

**Regla de dependencias**: `infrastructure` → `application` → `domain`.
Nunca en sentido contrario.

---

## Frontend: Next.js App Router

```
app/
├── layout.tsx           ← Layout raíz
├── page.tsx             ← Página principal
└── [feature]/           ← Segmentos por feature
    ├── page.tsx
    └── components/

components/              ← Componentes reutilizables globales
lib/
├── api/                 ← Clientes HTTP centralizados
└── utils/
hooks/                   ← Custom hooks (React Query / SWR)
```

---

## Flujo de Datos

```
Usuario → Frontend (Next.js)
        → lib/api/ (cliente HTTP)
        → Backend (Express router)
        → Application (caso de uso)
        → Domain (lógica de negocio)
        → Infrastructure (Prisma)
        → PostgreSQL
```

---

## Contratos entre Capas

- Los contratos de API se especifican en `specs/api/`.
- Los tipos compartidos (DTOs, entidades) viven en `packages/shared`.
- Los esquemas de base de datos se especifican en `specs/database/` y se implementan en `prisma/schema.prisma`.
