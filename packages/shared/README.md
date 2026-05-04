# packages/shared

Tipos TypeScript y esquemas de validación compartidos entre `apps/frontend` y `apps/backend`.

## Contenido esperado

- **Tipos de dominio**: interfaces y tipos que representan entidades del negocio.
- **Esquemas Zod**: validaciones compartidas usadas tanto en frontend (formularios) como en backend (request validation).
- **DTOs**: Data Transfer Objects para contratos de API.

## Reglas

- No importar desde `apps/frontend/` ni `apps/backend/`.
- Todo lo que se defina aquí debe estar alineado con las specs en `specs/api/` y `specs/database/`.
- Exportar desde un `index.ts` centralizado.
