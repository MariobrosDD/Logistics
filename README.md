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
npm run db:seed
npx nx run-many -t serve -p api panel
```

- API: http://localhost:3000/api
- Panel: http://localhost:4200
- Documentación de la API: http://localhost:3000/docs

### Documentación de la API

La especificación OpenAPI se genera sola a partir de los controladores y DTOs, y se muestra con Scalar. Desde ahí se pueden probar las rutas: primero `POST /api/auth/login`, después se pega el `accessToken` en la sección de autenticación.

El documento en JSON está en http://localhost:3000/docs/openapi.json. Sirve para importarlo en otras herramientas o para generar clientes.

Está activa salvo con `NODE_ENV=production`. La variable `API_DOCS` (`true` o `false`) permite forzarla en cualquier entorno.

### Datos de demostración

`npm run db:seed` crea la organización **Logística Demo** con pedidos en distintos estados. Se puede repetir: borra y vuelve a crear solo esa organización. No funciona con `NODE_ENV=production`.

| Rol           | Email                                                 | Contraseña            |
| ------------- | ----------------------------------------------------- | --------------------- |
| Administrador | `admin@demo.test`                                     | `demo-admin-123`      |
| Operador      | `operador@demo.test`                                  | `demo-operador-123`   |
| Repartidores  | `rita@demo.test`, `luis@demo.test`, `carla@demo.test` | `demo-repartidor-123` |

Estas cuentas son solo para desarrollo local.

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
