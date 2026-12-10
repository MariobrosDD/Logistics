# Logistics

Delivery management platform with real-time tracking.

## Applications

| Project         | Description                       | Technology |
| --------------- | --------------------------------- | ---------- |
| `apps/api`      | REST and WebSocket API            | NestJS     |
| `apps/panel`    | Operations panel with a fleet map | Angular    |
| `apps/driver`   | Driver app                        | Angular    |
| `apps/tracking` | Public order tracking             | Angular    |
| `libs/shared`   | Shared types and enums            | TypeScript |
| `libs/session`  | Login and session for the apps    | Angular    |
| `libs/ui`       | Logo and footer used by every app | Angular    |

## Requirements

- Node.js 22 or later
- Docker Desktop

## Getting started

```bash
npm install
cp .env.example .env
npm run db:up
npm run migration:run
npm run db:seed
npx nx run-many -t serve -p api panel driver tracking
```

- API: http://localhost:3000/api
- Panel: http://localhost:4200
- Driver: http://localhost:4201
- Tracking: http://localhost:4202
- API docs: http://localhost:3000/docs

### Tracking links

Each order has a public link for its recipient. Copy it from the order page in the panel.

The address of the tracking app comes from the `tracking-url` meta tag in `apps/panel/src/index.html`. Change it to the public address before deploying the panel.

### Driver location

The driver app sends the location only while **Share my location** is on and the app is open. Browsers allow it on `localhost` and on sites served over HTTPS.

### API docs

The OpenAPI specification is generated from the controllers and DTOs and served with Scalar. You can try the routes from there: first call `POST /api/auth/login`, then paste the `accessToken` in the authentication section.

The JSON document is at http://localhost:3000/docs/openapi.json, for importing into other tools or generating clients.

The docs are enabled unless `NODE_ENV=production`. The `API_DOCS` variable (`true` or `false`) forces them on or off in any environment.

### Demo data

`npm run db:seed` creates the **Demo Logistics** organization with orders in different states. It can be run again: it deletes and recreates only that organization. It does not run with `NODE_ENV=production`.

| Role     | Email                                                 | Password            |
| -------- | ----------------------------------------------------- | ------------------- |
| Admin    | `admin@demo.test`                                     | `demo-admin-123`    |
| Operator | `operator@demo.test`                                  | `demo-operator-123` |
| Drivers  | `rita@demo.test`, `luis@demo.test`, `carla@demo.test` | `demo-driver-123`   |

These accounts are for local development only.

## Useful commands

```bash
npx nx run-many -t build
npx nx run-many -t test
npx nx run-many -t lint
npx nx graph
```

## Order states

`CREATED → ASSIGNED → PICKED_UP → ON_THE_WAY → DELIVERED`, with an exit to `FAILED` or `CANCELLED`.

- Assignment is done with `/assign` and only before pickup.
- The driver moves their own orders to `PICKED_UP`, `ON_THE_WAY`, `DELIVERED` or `FAILED`.
- Admins and operators can cancel any order that is not finished.
- The rules live in `libs/shared` and are shared by the API and the apps.
