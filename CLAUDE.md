<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan at
specs/001-better-auth-users/plan.md
<!-- SPECKIT END -->

# SDD_MONOREPO — Guía para Agentes AI

Monorepo spec-driven gestionado con **pnpm workspaces + TurboRepo + Spec-Kit (`.specify/`)**.
Todo cambio significativo DEBE comenzar desde una spec aprobada en `/specs`.

---

## Estructura del Monorepo

```
sdd_monorepo/
├── apps/
│   ├── frontend/          — Aplicación cliente (Next.js, App Router)
│   └── backend/           — API server (Express + Arquitectura Hexagonal)
├── packages/
│   └── shared/            — Tipos TypeScript y esquemas Zod compartidos
├── specs/
│   ├── overview.md        — Resumen del proyecto y fase actual
│   ├── architecture.md    — Arquitectura hexagonal + diseño del monorepo
│   ├── features/          — Specs funcionales, una por feature
│   ├── api/               — Contratos REST (endpoints, payloads, códigos HTTP)
│   ├── database/          — Esquemas Prisma y modelos de datos
│   └── ui/                — Componentes, páginas y flujos UX
├── .specify/              — Gobernanza Spec-Kit (templates, memoria, extensiones)
└── CLAUDE.md              — Este archivo
```

Consulta `apps/frontend/CLAUDE.md` y `apps/backend/CLAUDE.md` para reglas específicas de cada capa.

---

## Flujo de Trabajo Spec-Driven

Seguir **siempre** este orden:

1. **Leer specs** — localiza los archivos relevantes en `/specs` antes de tocar código.
   Si la spec falta o está incompleta, detente y solicita una actualización de spec.
2. **Planificar** — deriva un plan corto desde las specs (qué archivos, qué capa, qué tests).
3. **Implementar** — aplica cambios solo en la carpeta correcta (`apps/frontend`, `apps/backend`, `packages/shared`).
4. **Verificar** — propone o actualiza tests que cubran los criterios de aceptación de la spec.
5. **Sincronizar** — si la spec evoluciona, actualiza el código; specs son siempre la fuente de verdad.

---

## Reglas Globales

- **No vibe-coding**: cada cambio significativo necesita una spec que lo justifique.
- **No mezclar capas**: frontend y backend nunca comparten carpetas de código.
- Los tipos y contratos compartidos van en `packages/shared`, no en imports cruzados ocultos.
- Ninguna llamada a la API desde el frontend sin una spec en `specs/api/`.
- El cliente de Prisma solo puede instanciarse en la capa de infraestructura del backend.
- No mover ni renombrar `apps/`, `packages/`, `specs/` sin instrucción explícita.

---

## Comandos Raíz (pnpm)

| Comando | Descripción |
|---|---|
| `pnpm install` | Instalar dependencias en todo el monorepo |
| `pnpm build` | Build ordenado por dependencias (TurboRepo) |
| `pnpm dev` | Iniciar todos los servicios en modo desarrollo |
| `pnpm db:generate` | Sincronizar cliente Prisma con el esquema PostgreSQL |

---

## Coordinación de archivos CLAUDE.md

- **Este archivo**: layout global, workflow spec-driven, reglas que aplican a todas las capas.
- **`apps/frontend/CLAUDE.md`**: stack Next.js, componentes, routing, styling, consumo de API.
- **`apps/backend/CLAUDE.md`**: Arquitectura Hexagonal, capas Domain/Application/Infrastructure, Prisma.

En caso de conflicto: los principios globales de este archivo tienen precedencia.
