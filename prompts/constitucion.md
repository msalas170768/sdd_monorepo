# CONSTITUCIÓN DEL MONOREPO: SDD_MONOREPO

Este documento define las reglas de oro, estándares técnicos y procedimientos obligatorios para garantizar la coherencia y calidad en el desarrollo de este monorepo.

---

## 🏗️ 1. ARQUITECTURA DEL MONOREPO
El proyecto utiliza una estructura de *Monorepo* gestionada con:
*   *Gestor de Paquetes*: pnpm (Uso obligatorio de workspaces).
*   *Orquestador*: TurboRepo para caché remota y ejecución de tareas en paralelo.
*   *Gestión de Specs: Spec-kit mediante el framework **Spec-Driven Development (SDD)*.

### Estructura de Directorios
- /apps/frontend: Aplicación cliente (Next.js).
- /apps/backend: Servidor de API (Express con Arquitectura Hexagonal).
- /packages/shared: Tipos TypeScript y esquemas de validación compartidos.
- /.specify: Gobernanza, memoria del proyecto y especificaciones funcionales.

---

## 🛠️ 2. ESPECIFICACIONES TÉCNICAS: BACKEND (EXPRESS)
El backend debe seguir estrictamente los principios de *Arquitectura Hexagonal*:

*   *Capas Obligatorias*:
    1.  Domain: Lógica pura, entidades y puertos (interfaces). *Prohibido importar librerías externas o frameworks*.
    2.  Application: Casos de uso. Orquesta el flujo sin conocer detalles de infraestructura.
    3.  Infrastructure: Adaptadores (Express, Prisma, APIs externas). 
*   *Persistencia*:
    - *ORM*: Prisma.
    - *DB*: PostgreSQL.
    - *Regla*: El cliente de Prisma solo puede instanciarse en la capa de infraestructura.
*   *Inyección de Dependencias*: Los servicios de aplicación deben recibir sus repositorios a través del constructor (puertos).

---

## 🎨 3. ESPECIFICACIONES TÉCNICAS: FRONTEND (NEXT.JS)
El frontend debe priorizar el rendimiento y la sincronización con el contrato de la API:

*   *Framework*: Next.js (App Router preferido).
*   *Estado y Fetching*: Uso de React Query o SWR para sincronización con el backend.
*   *Validación*: Los formularios deben usar los esquemas definidos en /packages/shared.
*   *Consumo de API*: Ninguna llamada a la API puede realizarse sin una spec previa en /.specify/specs/ que defina el contrato de datos.

---

## 📝 4. GOBERNANZA DE SPECS (SDD)
1.  *Primero la Spec*: No se escribe código de producción sin una especificación (.md) aprobada.
2.  *Verificación*: TurboRepo debe ejecutar spec:validate antes de cada build.
3.  *Sincronización*: Los cambios en el contrato del Backend deben actualizar automáticamente los tipos en /packages/shared.

---

## 🚦 5. COMANDOS CLAVE
*   pnpm install: Instalar dependencias en todo el monorepo.
*   pnpm build: Construir todos los proyectos respetando el orden de dependencia.
*   pnpm dev: Iniciar el entorno de desarrollo para todos los servicios.
*   pnpm db:generate: Sincronizar el cliente de Prisma con el esquema PostgreSQL.

---

## ⚖️ 6. ACUERDOS DE CALIDAD
- *Tipado*: strict: true en todos los archivos tsconfig.json.
- *Git*: Commits siguiendo el estándar de Conventional Commits.
- *Revisión*: Cada PR debe ser validada contra las Specs originales para asegurar que no hay desviación técnica.


