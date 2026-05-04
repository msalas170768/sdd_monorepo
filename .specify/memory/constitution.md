<!--
## Sync Impact Report

- **Version change**: N/A (template) → 1.0.0
- **Modified principles**: N/A — initial creation from `prompts/constitucion.md`
- **Added sections**:
  - I. Arquitectura del Monorepo
  - II. Backend: Arquitectura Hexagonal
  - III. Frontend: Next.js
  - IV. Spec-Driven Development (SDD)
  - V. Acuerdos de Calidad
  - Comandos Clave
  - Governance
- **Removed sections**: `[SECTION_3_NAME]` omitted — content fully covered by 5 principles
- **Templates requiring updates**:
  - `.specify/templates/plan-template.md` ✅ Constitution Check gates remain generic placeholders (filled per feature)
  - `.specify/templates/spec-template.md` ✅ No changes required
  - `.specify/templates/tasks-template.md` ✅ No changes required
  - `.specify/templates/commands/` ✅ No files found — nothing to update
- **Follow-up TODOs**: None — all placeholders resolved
-->

# SDD_MONOREPO Constitution

## Core Principles

### I. Arquitectura del Monorepo

Este proyecto DEBE seguir una estructura de Monorepo gestionada mediante:

- **Gestor de paquetes**: `pnpm` con workspaces (uso obligatorio).
- **Orquestador**: TurboRepo para caché remota y ejecución de tareas en paralelo.
- **Gobernanza de especificaciones**: Spec-Kit bajo el framework **Spec-Driven Development (SDD)**.

**Estructura de directorios obligatoria**:

```
/apps/frontend     — Aplicación cliente (Next.js)
/apps/backend      — Servidor de API (Express + Arquitectura Hexagonal)
/packages/shared   — Tipos TypeScript y esquemas de validación compartidos
/.specify          — Gobernanza, memoria del proyecto y especificaciones funcionales
```

Toda desviación de esta estructura DEBE justificarse en el `plan.md` de la feature correspondiente.

### II. Backend: Arquitectura Hexagonal (NON-NEGOTIABLE)

El backend DEBE seguir estrictamente los principios de **Arquitectura Hexagonal**:

- **Capa Domain**: Lógica de negocio pura, entidades y puertos (interfaces).
  Está **prohibido** importar librerías externas o frameworks en esta capa.
- **Capa Application**: Casos de uso. Orquesta el flujo sin conocer detalles de infraestructura.
- **Capa Infrastructure**: Adaptadores (Express, Prisma, APIs externas).

**Persistencia**:

- ORM: Prisma — el cliente SOLO puede instanciarse en la capa de infraestructura.
- Base de datos: PostgreSQL.

**Inyección de dependencias**: Los servicios de aplicación DEBEN recibir sus repositorios
a través del constructor (puertos), nunca mediante importaciones directas de infraestructura.

### III. Frontend: Next.js

El frontend DEBE priorizar el rendimiento y la sincronización con el contrato de la API:

- **Framework**: Next.js con App Router (preferido sobre Pages Router).
- **Estado y Fetching**: React Query o SWR para toda sincronización con el backend.
- **Validación**: Los formularios DEBEN usar los esquemas definidos en `/packages/shared`.
- **Consumo de API**: Ninguna llamada a la API puede realizarse sin una spec aprobada
  en `/.specify/specs/` que defina el contrato de datos.

### IV. Spec-Driven Development (NON-NEGOTIABLE)

Toda nueva funcionalidad de producción DEBE seguir este flujo obligatorio:

1. **Spec primero**: No se escribe código de producción sin una especificación `.md` aprobada.
2. **Verificación continua**: TurboRepo DEBE ejecutar `spec:validate` antes de cada build.
3. **Sincronización de contratos**: Los cambios en el contrato del Backend DEBEN actualizar
   automáticamente los tipos en `/packages/shared`.

### V. Acuerdos de Calidad

- **Tipado estricto**: `strict: true` DEBE estar habilitado en todos los archivos `tsconfig.json`.
- **Commits**: El estándar **Conventional Commits** es obligatorio en todos los commits del repositorio.
- **Revisión de PRs**: Cada PR DEBE validarse contra las Specs originales para garantizar
  que no existe desviación técnica respecto al contrato especificado.

## Comandos Clave

Comandos disponibles en la raíz del monorepo mediante `pnpm`:

| Comando | Descripción |
|---|---|
| `pnpm install` | Instalar dependencias en todo el monorepo |
| `pnpm build` | Construir todos los proyectos respetando el orden de dependencia |
| `pnpm dev` | Iniciar el entorno de desarrollo para todos los servicios |
| `pnpm db:generate` | Sincronizar el cliente de Prisma con el esquema PostgreSQL |

## Governance

Esta Constitución tiene precedencia sobre cualquier otra práctica o convención del proyecto.

**Procedimiento de enmienda**:

1. Toda modificación DEBE documentarse con la motivación y el impacto esperado.
2. Los cambios MAJOR (eliminación o redefinición de principios) requieren revisión colectiva
   del equipo antes de ser aplicados.
3. Los cambios MINOR o PATCH pueden aplicarse con aprobación del autor de la PR.
4. La versión DEBE incrementarse conforme al esquema semántico:
   - MAJOR: Incompatibilidades hacia atrás en gobernanza o principios existentes.
   - MINOR: Nuevos principios o secciones añadidas o significativamente ampliadas.
   - PATCH: Aclaraciones, correcciones de redacción o refinamientos no semánticos.

**Revisión de cumplimiento**: Toda PR DEBE verificar el cumplimiento de los principios de esta
Constitución. Las complejidades adicionales DEBEN justificarse en el `plan.md` de la feature
bajo la sección "Complexity Tracking".

**Version**: 1.0.0 | **Ratified**: 2026-05-02 | **Last Amended**: 2026-05-02
