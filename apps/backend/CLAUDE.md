# Backend — Reglas para Agentes AI

Stack: **Express + TypeScript + Arquitectura Hexagonal + Prisma + PostgreSQL**

Lee siempre `specs/api/` y `specs/database/` antes de modificar código de backend.

---

## Estructura del Proyecto (Arquitectura Hexagonal)

```
apps/backend/
├── src/
│   ├── domain/            — Entidades, puertos (interfaces), lógica pura
│   │   ├── entities/
│   │   └── ports/
│   ├── application/       — Casos de uso, orquestación de flujos
│   │   └── use-cases/
│   ├── infrastructure/    — Adaptadores: Express, Prisma, APIs externas
│   │   ├── http/          — Routers y controllers Express
│   │   ├── persistence/   — Repositorios Prisma
│   │   └── external/      — Clientes de APIs de terceros
│   └── index.ts           — Entry point
├── prisma/
│   └── schema.prisma
└── CLAUDE.md              — Este archivo
```

---

## Reglas por Capa

### Domain (`src/domain/`)
- Lógica de negocio pura: entidades y puertos (interfaces).
- **PROHIBIDO** importar librerías externas, Express, Prisma o cualquier framework.
- Los puertos definen qué necesita el dominio; nunca cómo se implementa.

### Application (`src/application/`)
- Casos de uso que orquestan el flujo usando los puertos del dominio.
- No conoce detalles de Express, Prisma ni ninguna infraestructura.
- Recibe repositorios y servicios a través del **constructor** (inyección de dependencias).

### Infrastructure (`src/infrastructure/`)
- Adaptadores concretos que implementan los puertos del dominio.
- Único lugar donde se puede instanciar el cliente de Prisma.
- Los routers Express van aquí, no en Application ni Domain.

---

## Restricciones

- No importar nada de `apps/frontend/` directamente.
- Los tipos compartidos van en `packages/shared`, no redefinirlos aquí.
- No instanciar `PrismaClient` fuera de `src/infrastructure/persistence/`.
- Toda modificación al esquema Prisma debe reflejarse en `specs/database/`.
