# @repo/db

Paquete compartido de base de datos: esquema Prisma + cliente generado para el monorepo.

## Setup

```bash
# 1. Variables de entorno (crea un .env en este directorio)
echo 'DATABASE_URL="postgresql://user:pass@localhost:5432/sdd_db"' > .env

# 2. Generar el cliente Prisma
pnpm generate

# 3. Aplicar migraciones a la base de datos
pnpm migrate
```

## Comandos

| Comando | Descripción |
|---------|-------------|
| `pnpm generate` | Regenera el cliente TypeScript desde el schema |
| `pnpm migrate` | Aplica las migraciones pendientes (requiere PostgreSQL) |
| `pnpm db:push` | Sincroniza el schema sin migraciones (solo dev) |
| `pnpm studio` | Abre Prisma Studio en http://localhost:5555 |

## Uso

```typescript
import { PrismaClient } from "@repo/db";
// Solo instanciar en apps/backend/src/infrastructure/persistence/prisma.client.ts
```
