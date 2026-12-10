import { OrderStatus, OrderView } from '@logistics/shared';
import {
  directionsUrl,
  failStep,
  nextPlace,
  nextStep,
  phoneUrl,
} from './delivery';

const order = {
  pickup: { address: 'Warehouse', location: { lat: -34.6, lng: -58.3 } },
  dropoff: { address: 'Home', location: { lat: -34.5, lng: -58.4 } },
} as OrderView;

describe('delivery', () => {
  it('leads the driver one step at a time', () => {
    expect(nextStep(OrderStatus.Assigned)?.status).toBe(OrderStatus.PickedUp);
    expect(nextStep(OrderStatus.PickedUp)?.status).toBe(OrderStatus.OnTheWay);
    expect(nextStep(OrderStatus.OnTheWay)?.status).toBe(OrderStatus.Delivered);
    expect(nextStep(OrderStatus.Delivered)).toBeNull();
  });

  it('allows a failed delivery only after pickup', () => {
    expect(failStep(OrderStatus.Assigned)).toBeNull();
    expect(failStep(OrderStatus.PickedUp)).not.toBeNull();
    expect(failStep(OrderStatus.OnTheWay)).not.toBeNull();
  });

  it('asks before the changes that cannot be undone', () => {
    expect(nextStep(OrderStatus.OnTheWay)?.confirm).toBeDefined();
    expect(failStep(OrderStatus.OnTheWay)?.confirm).toBeDefined();
    expect(nextStep(OrderStatus.Assigned)?.confirm).toBeUndefined();
  });

  it('points to the pickup first and then to the drop-off', () => {
    const at = (status: OrderStatus) =>
      nextPlace({ ...order, status }).place.address;
    expect(at(OrderStatus.Assigned)).toBe('Warehouse');
    expect(at(OrderStatus.PickedUp)).toBe('Home');
  });

  it('builds the directions and phone links', () => {
    expect(directionsUrl(order.dropoff)).toContain('destination=-34.5,-58.4');
    expect(phoneUrl('+54 11 5555-0104')).toBe('tel:+541155550104');
  });
});
