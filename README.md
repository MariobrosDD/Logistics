# Logística

Plataforma de gestión de entregas con seguimiento en tiempo real.

## Aplicaciones

| Proyecto        | Descripción                               | Tecnología          |
| --------------- | ----------------------------------------- | ------------------- |
| `apps/api`      | API REST y WebSocket                      | NestJS              |
| `apps/panel`    | Panel de operaciones con mapa de la flota | Angular             |
| `apps/driver`   | App del repartidor                        | Angular + Capacitor |
| `apps/tracking` | Seguimiento público del pedido            | Angular             |
| `libs/shared`   | Tipos y enums compartidos                 | TypeScript          |

## Requisitos

- Node.js 22 o superior
- Docker Desktop

## Puesta en marcha

```bash
npm install
cp .env.example .env
npm run db:up
npm run migration:run
npx nx serve api
npx nx serve panel
```

## Base de datos

| Comando | Acción |
|---|---|
| `npm run db:up` | Levanta PostgreSQL + PostGIS y Redis |
| `npm run db:down` | Detiene los contenedores |
| `npm run migration:generate -- apps/api/src/database/migrations/Nombre` | Genera una migración a partir de los cambios en las entidades |
| `npm run migration:run` | Aplica las migraciones pendientes |
| `npm run migration:revert` | Revierte la última migración |

## API

| Método | Ruta | Acceso |
|---|---|---|
| `GET` | `/api/health` | Público |
| `POST` | `/api/auth/register` | Público: crea la organización y su administrador |
| `POST` | `/api/auth/login` | Público |
| `GET` | `/api/auth/me` | Autenticado |
| `GET` | `/api/users` | `ADMIN`, `OPERADOR` |
| `POST` | `/api/users` | `ADMIN`: crea operadores y repartidores |
| `GET` | `/api/drivers` | `ADMIN`, `OPERADOR`: repartidores con pedidos activos y última ubicación |
| `POST` | `/api/orders` | `ADMIN`, `OPERADOR` |
| `GET` | `/api/orders?status=&page=&limit=` | Todos: el repartidor ve solo sus pedidos |
| `GET` | `/api/orders/:id` | Todos: detalle con historial |
| `POST` | `/api/orders/:id/assign` | `ADMIN`, `OPERADOR`: asigna o reasigna antes del retiro |
| `PATCH` | `/api/orders/:id/status` | Todos, según la máquina de estados |
| `GET` | `/api/tracking/:token` | Público: seguimiento sin datos personales |

Las rutas son privadas por defecto y requieren el encabezado `Authorization: Bearer <token>`.

## Comandos útiles

```bash
npx nx run-many -t build
npx nx run-many -t test
npx nx run-many -t lint
npx nx graph
```

## Estados de un pedido

`CREADO → ASIGNADO → RETIRADO → EN_CAMINO → ENTREGADO`, con salida a `FALLIDO` o `CANCELADO`.

- La asignación se hace con `/assign` y solo antes del retiro.
- El repartidor avanza `RETIRADO`, `EN_CAMINO`, `ENTREGADO` o `FALLIDO` en sus propios pedidos.
- Administradores y operadores pueden cancelar cualquier pedido que no esté finalizado.
- Las reglas están en `libs/shared` y las comparten la API y las apps.
