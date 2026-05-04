# Feature Specification: Módulo de Usuarios (Better-Auth)

**Feature Branch**: `001-better-auth-users`
**Created**: 2026-05-02
**Status**: Draft
**Input**: User description: "Define el modulo de usuarios segun el framework Better-Auth, que incluya tabla de usuarios, sesiones para autenticacion, manejo de roles"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registro e Inicio de Sesión (Priority: P1)

Un usuario nuevo puede crear una cuenta con email y contraseña, verificar su correo
y obtener una sesión activa. Un usuario existente puede iniciar sesión y recibir una
sesión válida.

**Why this priority**: Sin registro y autenticación no existe ninguna otra funcionalidad.
Es el bloque fundacional del módulo.

**Independent Test**: Se puede probar completamente creando un usuario, verificando el email
y confirmando que la sesión generada es válida y contiene los datos correctos del usuario.

**Acceptance Scenarios**:

1. **Given** un visitante sin cuenta, **When** proporciona email y contraseña válidos,
   **Then** se crea un usuario, se envía un email de verificación y se genera una sesión activa.
2. **Given** un usuario registrado con email verificado, **When** inicia sesión con
   credenciales correctas, **Then** recibe una sesión válida con token y fecha de expiración.
3. **Given** un usuario que intenta iniciar sesión, **When** proporciona credenciales incorrectas,
   **Then** el acceso es denegado y no se crea ninguna sesión.

---

### User Story 2 - Gestión de Sesiones (Priority: P2)

Un usuario autenticado puede mantener sesiones activas en múltiples dispositivos, cerrar
sesión en uno o en todos, y las sesiones expiradas son invalidadas automáticamente.

**Why this priority**: Las sesiones son el mecanismo de seguridad central; sin gestión
correcta no se puede garantizar la integridad de acceso.

**Independent Test**: Se puede probar creando múltiples sesiones para el mismo usuario,
cerrando una, verificando que las demás permanecen activas, y confirmando que una sesión
expirada es rechazada.

**Acceptance Scenarios**:

1. **Given** un usuario con sesión activa, **When** cierra sesión, **Then** su token
   queda inválido y no puede acceder a recursos protegidos.
2. **Given** un usuario con sesiones en tres dispositivos, **When** cierra sesión global,
   **Then** todas sus sesiones son invalidadas simultáneamente.
3. **Given** una sesión cuya fecha de expiración ha pasado, **When** se intenta usar,
   **Then** es rechazada y se solicita nuevo inicio de sesión.

---

### User Story 3 - Asignación y Control de Roles (Priority: P3)

A los usuarios se les puede asignar un rol (ej. `admin`, `user`) que determina a qué
funcionalidades tienen acceso. Un administrador puede cambiar el rol de otro usuario.

**Why this priority**: El control de acceso por roles es una capa de seguridad adicional
que no bloquea las funcionalidades básicas de autenticación.

**Independent Test**: Se puede probar asignando el rol `admin` a un usuario, verificando
que puede acceder a rutas protegidas por ese rol, y que un usuario con rol `user` no puede.

**Acceptance Scenarios**:

1. **Given** un usuario recién registrado, **When** se completa su registro,
   **Then** se le asigna automáticamente el rol `user` por defecto.
2. **Given** un usuario con rol `admin`, **When** accede a un recurso restringido a admins,
   **Then** el acceso es concedido.
3. **Given** un usuario con rol `user`, **When** intenta acceder a un recurso de admin,
   **Then** el acceso es denegado con un mensaje apropiado.

---

### Edge Cases

- ¿Qué ocurre si un usuario intenta registrarse con un email ya existente?
  → El sistema DEBE informar que el email ya está en uso sin revelar datos del titular.
- ¿Qué ocurre si el token de verificación de email expira?
  → El sistema DEBE permitir reenviar el email de verificación.
- ¿Qué ocurre si se intenta usar un token de sesión manipulado o inválido?
  → El sistema DEBE rechazarlo sin revelar información sobre su validez o expiración real.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE almacenar usuarios con identidad única por email,
  nombre, estado de verificación y marcas de tiempo de creación/actualización.
- **FR-002**: El sistema DEBE crear sesiones autenticadas con token único, fecha de
  expiración, dirección IP y user-agent para trazabilidad.
- **FR-003**: El sistema DEBE soportar múltiples cuentas de proveedor por usuario
  (credenciales propias y OAuth futuro) mediante una tabla de cuentas vinculadas.
- **FR-004**: El sistema DEBE gestionar verificaciones por token (email, cambio de
  contraseña) con expiración configurable.
- **FR-005**: El sistema DEBE asignar a cada usuario exactamente un rol activo
  (`user` por defecto, `admin` como rol elevado).
- **FR-006**: El sistema DEBE invalidar sesiones al cerrar sesión explícitamente
  o cuando su fecha de expiración sea alcanzada.
- **FR-007**: El sistema DEBE impedir el registro con un email ya existente,
  informando al usuario sin exponer datos de otros usuarios.

### Key Entities

- **User**: Identidad del usuario — id, email, nombre, estado de verificación de email,
  avatar (opcional), rol asignado, fechas de creación y actualización.
- **Session**: Sesión activa — id, token único, referencia al usuario, fecha de expiración,
  IP de origen, user-agent, fechas de creación y actualización.
- **Account**: Vínculo entre usuario y proveedor de identidad — id, referencia al usuario,
  id del proveedor, tipo de proveedor (credentials/oauth), tokens de acceso y refresco,
  hash de contraseña (solo para credentials), fechas de creación y actualización.
- **Verification**: Token de verificación — id, identificador (email), valor del token,
  fecha de expiración, fechas de creación y actualización.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario nuevo puede completar registro, verificación de email e
  inicio de sesión en menos de 2 minutos.
- **SC-002**: Las sesiones expiradas son rechazadas en el 100% de los intentos de acceso,
  sin excepciones.
- **SC-003**: La asignación de roles es consistente — ningún recurso protegido por rol
  es accesible por un usuario sin el rol requerido.
- **SC-004**: Un usuario puede mantener sesiones activas simultáneas en al menos
  5 dispositivos sin interferencia entre ellas.
- **SC-005**: El cierre de sesión global invalida todas las sesiones del usuario
  en menos de 1 segundo.

---

## Assumptions

- Better-Auth se configura en el backend como proveedor de autenticación principal.
- La autenticación inicial soporta solo credenciales (email + contraseña);
  OAuth se añadirá en una fase posterior y la tabla `account` debe soportarlo desde ya.
- Los roles son estáticos en esta fase: `user` y `admin`. Un sistema de permisos
  dinámico es fuera de alcance para esta spec.
- El almacenamiento de sesiones es persistente en base de datos (no solo en memoria).
- La verificación de email es obligatoria antes de poder iniciar sesión.
- La retención de datos de usuario sigue las prácticas estándar del dominio;
  la política de eliminación de cuentas se especificará en una feature separada.
