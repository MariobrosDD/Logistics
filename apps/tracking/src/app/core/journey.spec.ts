import { OrderStatus, TrackingView, VehicleType } from '@logistics/shared';
import {
  buildStops,
  distanceKm,
  formatDistance,
  readToken,
  statusHeadline,
  statusNote,
  statusTone,
} from './journey';

const view = (status: OrderStatus, travelled: OrderStatus[]): TrackingView => ({
  code: 'ORD-ABCD2345',
  status,
  dropoffAddress: 'Av. Cabildo 2000',
  dropoffLocation: { lat: -34.56, lng: -58.45 },
  driver: {
    firstName: 'Rita',
    vehicleType: VehicleType.Motorcycle,
    location: null,
  },
  history: travelled.map((item, index) => ({
    status: item,
    at: `2026-12-09T1${index}:00:00.000Z`,
  })),
  createdAt: '2026-12-09T10:00:00.000Z',
  deliveredAt: null,
});

describe('journey', () => {
  it('lists the steps from first to last', () => {
    const stops = buildStops(
      view(OrderStatus.Assigned, [OrderStatus.Created, OrderStatus.Assigned]),
    );
    expect(stops.map((stop) => [stop.status, stop.state])).toEqual([
      [OrderStatus.Created, 'passed'],
      [OrderStatus.Assigned, 'current'],
      [OrderStatus.PickedUp, 'ahead'],
      [OrderStatus.OnTheWay, 'ahead'],
      [OrderStatus.Delivered, 'ahead'],
    ]);
  });

  it('shows nothing ahead once the order has ended', () => {
    const stops = buildStops(
      view(OrderStatus.Cancelled, [OrderStatus.Created, OrderStatus.Cancelled]),
    );
    expect(stops.map((stop) => stop.status)).toEqual([
      OrderStatus.Created,
      OrderStatus.Cancelled,
    ]);
  });

  it('shows a reassigned order once, with the latest time', () => {
    const stops = buildStops(
      view(OrderStatus.Assigned, [
        OrderStatus.Created,
        OrderStatus.Assigned,
        OrderStatus.Assigned,
      ]),
    );
    const assigned = stops.filter(
      (stop) => stop.status === OrderStatus.Assigned,
    );
    expect(assigned).toHaveLength(1);
    expect(assigned[0].at).toBe('2026-12-09T12:00:00.000Z');
  });

  it('picks the tone for each outcome', () => {
    expect(statusTone(OrderStatus.OnTheWay)).toBe('active');
    expect(statusTone(OrderStatus.Delivered)).toBe('delivered');
    expect(statusTone(OrderStatus.Failed)).toBe('failed');
    expect(statusTone(OrderStatus.Cancelled)).toBe('cancelled');
  });

  it('names the driver when there is one', () => {
    const order = view(OrderStatus.OnTheWay, []);
    expect(statusHeadline(order)).toBe('Rita is on the way');
    expect(statusHeadline({ ...order, driver: null })).toBe(
      'Your driver is on the way',
    );
  });

  it('says what to do only when the order did not arrive', () => {
    expect(statusNote(OrderStatus.Failed)).toContain('new delivery');
    expect(statusNote(OrderStatus.Cancelled)).toContain('Contact the sender');
    expect(statusNote(OrderStatus.Delivered)).toBeNull();
  });

  it('measures and formats distances', () => {
    const km = distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 });
    expect(km).toBeCloseTo(111.19, 1);
    expect(formatDistance(km)).toEqual({ value: '111', unit: 'km' });
    expect(formatDistance(3.24)).toEqual({ value: '3.2', unit: 'km' });
    expect(formatDistance(0.42)).toEqual({ value: '400', unit: 'm' });
    expect(formatDistance(0)).toEqual({ value: '50', unit: 'm' });
    expect(formatDistance(0.99)).toEqual({ value: '1.0', unit: 'km' });
  });

  it('reads the token from a link or on its own', () => {
    const token = 'Xct6pnORldiPISPmo7oQUSkxNYzsUPRw';
    expect(readToken(token)).toBe(token);
    expect(readToken(` https://track.test/${token}/?from=sms `)).toBe(token);
    expect(readToken('ORD-ABCD2345')).toBeNull();
    expect(readToken('')).toBeNull();
  });
});
