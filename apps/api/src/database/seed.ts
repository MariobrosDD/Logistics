import {
  DriverStatus,
  OrderStatus,
  UserRole,
  VehicleType,
} from '@logistica/shared';
import { EntityManager } from 'typeorm';
import { toPoint } from '../common/geo';
import { Driver } from '../drivers/driver.entity';
import {
  generateOrderCode,
  generateTrackingToken,
} from '../orders/order-codes';
import { OrderEvent } from '../orders/order-event.entity';
import { Order } from '../orders/order.entity';
import { Organization } from '../organizations/organization.entity';
import { hashPassword } from '../users/password';
import { User } from '../users/user.entity';
import dataSource from './data-source';

const DEMO_SLUG = 'logistica-demo';

export const DEMO_ACCOUNTS = {
  admin: { email: 'admin@demo.test', password: 'demo-admin-123' },
  operator: { email: 'operador@demo.test', password: 'demo-operador-123' },
  driverPassword: 'demo-repartidor-123',
};

const DEPOT = {
  address: 'Depósito Central, Av. Corrientes 1500',
  lat: -34.6037,
  lng: -58.3871,
};

const DRIVERS = [
  {
    name: 'Rita Fernández',
    email: 'rita@demo.test',
    vehicle: VehicleType.Motorcycle,
    plate: 'A123BCD',
    at: { lat: -34.5955, lng: -58.3723 },
  },
  {
    name: 'Luis Romero',
    email: 'luis@demo.test',
    vehicle: VehicleType.Bicycle,
    plate: null,
    at: { lat: -34.6158, lng: -58.4005 },
  },
  {
    name: 'Carla Ruiz',
    email: 'carla@demo.test',
    vehicle: VehicleType.Car,
    plate: 'AB456CD',
    at: { lat: -34.5889, lng: -58.4307 },
  },
];

const DESTINATIONS = [
  {
    recipient: 'Lucía Gómez',
    phone: '+54 11 5555-0101',
    address: 'Av. Santa Fe 3200, Palermo',
    lat: -34.5875,
    lng: -58.4103,
    status: OrderStatus.Created,
    driver: null,
  },
  {
    recipient: 'Martín Sosa',
    phone: '+54 11 5555-0102',
    address: 'Defensa 900, San Telmo',
    lat: -34.6211,
    lng: -58.3719,
    status: OrderStatus.Created,
    driver: null,
  },
  {
    recipient: 'Paula Díaz',
    phone: '+54 11 5555-0103',
    address: 'Av. Rivadavia 5000, Caballito',
    lat: -34.618,
    lng: -58.438,
    status: OrderStatus.Assigned,
    driver: 1,
  },
  {
    recipient: 'Jorge Medina',
    phone: '+54 11 5555-0104',
    address: 'Av. Cabildo 2000, Belgrano',
    lat: -34.5627,
    lng: -58.4565,
    status: OrderStatus.OnTheWay,
    driver: 0,
  },
  {
    recipient: 'Sofía Herrera',
    phone: '+54 11 5555-0105',
    address: 'Av. Córdoba 4500, Villa Crespo',
    lat: -34.596,
    lng: -58.431,
    status: OrderStatus.PickedUp,
    driver: 2,
  },
  {
    recipient: 'Diego Castro',
    phone: '+54 11 5555-0106',
    address: 'Av. de Mayo 800, Monserrat',
    lat: -34.6088,
    lng: -58.379,
    status: OrderStatus.Delivered,
    driver: 0,
  },
];

const PATH: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.Created]: [OrderStatus.Created],
  [OrderStatus.Assigned]: [OrderStatus.Created, OrderStatus.Assigned],
  [OrderStatus.PickedUp]: [
    OrderStatus.Created,
    OrderStatus.Assigned,
    OrderStatus.PickedUp,
  ],
  [OrderStatus.OnTheWay]: [
    OrderStatus.Created,
    OrderStatus.Assigned,
    OrderStatus.PickedUp,
    OrderStatus.OnTheWay,
  ],
  [OrderStatus.Delivered]: [
    OrderStatus.Created,
    OrderStatus.Assigned,
    OrderStatus.PickedUp,
    OrderStatus.OnTheWay,
    OrderStatus.Delivered,
  ],
  [OrderStatus.Failed]: [OrderStatus.Created],
  [OrderStatus.Cancelled]: [OrderStatus.Created],
};

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

async function createUser(
  manager: EntityManager,
  organizationId: string,
  data: { email: string; password: string; fullName: string; role: UserRole },
): Promise<User> {
  const users = manager.getRepository(User);
  return users.save(
    users.create({
      organizationId,
      email: data.email,
      passwordHash: await hashPassword(data.password),
      fullName: data.fullName,
      role: data.role,
    }),
  );
}

async function seed(manager: EntityManager) {
  await manager.getRepository(Organization).delete({ slug: DEMO_SLUG });
  const organization = await manager
    .getRepository(Organization)
    .save({ name: 'Logística Demo', slug: DEMO_SLUG });

  const admin = await createUser(manager, organization.id, {
    ...DEMO_ACCOUNTS.admin,
    fullName: 'Ana Administradora',
    role: UserRole.Admin,
  });
  await createUser(manager, organization.id, {
    ...DEMO_ACCOUNTS.operator,
    fullName: 'Oscar Operador',
    role: UserRole.Operator,
  });

  const drivers: Driver[] = [];
  for (const data of DRIVERS) {
    const user = await createUser(manager, organization.id, {
      email: data.email,
      password: DEMO_ACCOUNTS.driverPassword,
      fullName: data.name,
      role: UserRole.Driver,
    });
    drivers.push(
      await manager.getRepository(Driver).save({
        organizationId: organization.id,
        userId: user.id,
        vehicleType: data.vehicle,
        licensePlate: data.plate,
        phone: '+54 11 4000-0000',
        status: DriverStatus.Available,
        lastLocation: toPoint(data.at),
        lastSeenAt: new Date(),
      }),
    );
  }

  for (const [index, data] of DESTINATIONS.entries()) {
    const driver = data.driver === null ? null : drivers[data.driver];
    const steps = PATH[data.status];
    const startedAt = 90 - index * 10;
    const order = await manager.getRepository(Order).save({
      organizationId: organization.id,
      code: generateOrderCode(),
      trackingToken: generateTrackingToken(),
      status: data.status,
      recipientName: data.recipient,
      recipientPhone: data.phone,
      pickupAddress: DEPOT.address,
      pickupLocation: toPoint(DEPOT),
      dropoffAddress: data.address,
      dropoffLocation: toPoint(data),
      instructions: null,
      driverId: driver?.id ?? null,
      assignedAt: driver ? minutesAgo(startedAt - 5) : null,
      deliveredAt:
        data.status === OrderStatus.Delivered
          ? minutesAgo(startedAt - 30)
          : null,
    });
    await manager
      .getRepository(Order)
      .update(order.id, { createdAt: minutesAgo(startedAt) });
    for (const [step, status] of steps.entries()) {
      await manager.getRepository(OrderEvent).save({
        orderId: order.id,
        status,
        createdById: admin.id,
        location: null,
        createdAt: minutesAgo(startedAt - step * 8),
      });
    }
  }

  return {
    organization: organization.name,
    drivers: drivers.length,
    orders: DESTINATIONS.length,
  };
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Los datos de demostración no se cargan en producción');
  }
  await dataSource.initialize();
  try {
    const result = await dataSource.transaction(seed);
    console.log(
      `Datos de demostración cargados: ${result.organization}, ${result.drivers} repartidores y ${result.orders} pedidos.`,
    );
    console.log(
      `Administrador: ${DEMO_ACCOUNTS.admin.email} / ${DEMO_ACCOUNTS.admin.password}`,
    );
    console.log(
      `Operador: ${DEMO_ACCOUNTS.operator.email} / ${DEMO_ACCOUNTS.operator.password}`,
    );
    console.log(
      `Repartidores: ${DRIVERS.map((d) => d.email).join(', ')} / ${DEMO_ACCOUNTS.driverPassword}`,
    );
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
