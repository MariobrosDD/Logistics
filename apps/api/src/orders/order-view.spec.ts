import { OrderStatus, VehicleType } from '@logistics/shared';
import { Driver } from '../drivers/driver.entity';
import { User } from '../users/user.entity';
import { OrderEvent } from './order-event.entity';
import { toTrackingView } from './order-view';
import { Order } from './order.entity';

const buildOrder = (status: OrderStatus): Order =>
  Object.assign(new Order(), {
    code: 'ORD-ABCD2345',
    status,
    recipientName: 'Lucía Gómez',
    recipientPhone: '+54 11 5555 0000',
    pickupAddress: 'Central Warehouse',
    pickupLocation: { type: 'Point', coordinates: [-58.4, -34.6] },
    dropoffAddress: 'Av. Siempreviva 742',
    dropoffLocation: { type: 'Point', coordinates: [-58.38, -34.61] },
    trackingToken: 'token',
    createdAt: new Date('2026-12-09T10:00:00Z'),
    deliveredAt: null,
    driver: Object.assign(new Driver(), {
      vehicleType: VehicleType.Motorcycle,
      phone: '+54 11 4444 0000',
      lastLocation: { type: 'Point', coordinates: [-58.39, -34.605] },
      user: Object.assign(new User(), {
        fullName: 'Rita Repartidora',
        email: 'rita@envios.test',
      }),
    }),
    events: [
      Object.assign(new OrderEvent(), {
        status: OrderStatus.Assigned,
        createdAt: new Date('2026-12-09T10:05:00Z'),
      }),
      Object.assign(new OrderEvent(), {
        status: OrderStatus.Created,
        createdAt: new Date('2026-12-09T10:00:00Z'),
      }),
    ],
  });

describe('public tracking view', () => {
  it('does not expose personal data', () => {
    const json = JSON.stringify(
      toTrackingView(buildOrder(OrderStatus.OnTheWay)),
    );

    expect(json).not.toContain('5555');
    expect(json).not.toContain('4444');
    expect(json).not.toContain('Lucía');
    expect(json).not.toContain('Repartidora');
    expect(json).not.toContain('rita@');
    expect(json).not.toContain('Warehouse');
  });

  it('shows the driver location only during delivery', () => {
    expect(
      toTrackingView(buildOrder(OrderStatus.OnTheWay)).driver?.location,
    ).toEqual({
      lat: -34.605,
      lng: -58.39,
    });
    expect(
      toTrackingView(buildOrder(OrderStatus.Assigned)).driver?.location,
    ).toBeNull();
    expect(
      toTrackingView(buildOrder(OrderStatus.Delivered)).driver?.location,
    ).toBeNull();
  });

  it('sorts the history chronologically', () => {
    expect(
      toTrackingView(buildOrder(OrderStatus.Assigned)).history.map(
        (h) => h.status,
      ),
    ).toEqual([OrderStatus.Created, OrderStatus.Assigned]);
  });
});
