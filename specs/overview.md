# Visión General del Proyecto

**Proyecto**: SDD_MONOREPO
**Fase actual**: Inicialización — estructura base del monorepo
**Última actualización**: 2026-05-02

---

## Descripción

Monorepo spec-driven que aloja una aplicación web full-stack compuesta por:

- **Frontend**: aplicación cliente en Next.js (App Router).
- **Backend**: API REST en Express con Arquitectura Hexagonal.
- **Shared**: tipos TypeScript y esquemas Zod compartidos.

Todo el desarrollo sigue el flujo **Spec-Driven Development (SDD)**:
spec aprobada → plan → implementación → tests → entrega.

---

## Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | Next.js, TypeScript, React Query / SWR |
| Backend | Express, TypeScript, Arquitectura Hexagonal |
| ORM | Prisma |
| Base de datos | PostgreSQL |
| Paquetes compartidos | Zod, TypeScript |
| Monorepo | pnpm workspaces + TurboRepo |
| Gobernanza | Spec-Kit (`.specify/`) |

---

## Fases del Proyecto

- [ ] **Fase 0**: Estructura base del monorepo (actual)
- [ ] **Fase 1**: Configuración de pnpm workspaces + TurboRepo
- [ ] **Fase 2**: Setup de base de datos y esquema Prisma inicial
- [ ] **Fase 3**: Primera feature funcional end-to-end

---

## Principios No Negociables

1. Ningún código de producción sin spec aprobada.
2. Arquitectura Hexagonal estricta en el backend.
3. Tipos y validaciones compartidos via `packages/shared`.
4. Conventional Commits en todos los commits.
