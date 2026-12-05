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
docker compose up -d
npx nx serve api
npx nx serve panel
```

## Comandos útiles

```bash
npx nx run-many -t build
npx nx run-many -t test
npx nx run-many -t lint
npx nx graph
```

## Estados de un pedido

`CREADO → ASIGNADO → RETIRADO → EN_CAMINO → ENTREGADO`, con salida a `FALLIDO` o `CANCELADO`.
