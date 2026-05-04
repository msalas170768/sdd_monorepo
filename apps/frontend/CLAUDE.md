# Frontend — Reglas para Agentes AI

Stack: **Next.js (App Router) + TypeScript + React Query / SWR**

Lee siempre `specs/ui/` y `specs/api/` antes de modificar código de frontend.

---

## Estructura del Proyecto

```
apps/frontend/
├── app/                   — Rutas y layouts (App Router)
│   ├── layout.tsx
│   └── page.tsx
├── components/            — Componentes reutilizables
├── lib/                   — Clientes API, utilidades, configuración
├── hooks/                 — Custom hooks (React Query / SWR)
└── CLAUDE.md              — Este archivo
```

---

## Reglas Técnicas

- **Framework**: Next.js con App Router. Preferir Server Components cuando no se necesite interactividad.
- **Estado y Fetching**: React Query o SWR para toda sincronización con el backend. No `useEffect` para fetching.
- **Validación**: Los formularios DEBEN usar esquemas Zod de `packages/shared`. No duplicar validaciones.
- **API**: Centralizar llamadas en `lib/api/`. Nunca llamar directamente a `fetch` desde componentes.
- **Tipado**: `strict: true`. Nunca usar `any`.
- **Estilos**: Seguir la convención definida en `specs/ui/`. No mezclar sistemas de estilos.

---

## Restricciones

- No importar nada de `apps/backend/` directamente.
- No definir tipos que ya existen en `packages/shared`.
- No realizar llamadas a la API sin una spec aprobada en `specs/api/`.
