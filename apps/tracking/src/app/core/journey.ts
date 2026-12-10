import {
  GeoPoint,
  isFinalStatus,
  OrderStatus,
  TrackingView,
  VehicleType,
} from '@logistics/shared';

export type Tone = 'active' | 'delivered' | 'failed' | 'cancelled';

export interface Stop {
  status: OrderStatus;
  label: string;
  at: string | null;
  state: 'ahead' | 'current' | 'passed';
}

const PATH: OrderStatus[] = [
  OrderStatus.Created,
  OrderStatus.Assigned,
  OrderStatus.PickedUp,
  OrderStatus.OnTheWay,
  OrderStatus.Delivered,
];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.Created]: 'Order received',
  [OrderStatus.Assigned]: 'Driver assigned',
  [OrderStatus.PickedUp]: 'Picked up',
  [OrderStatus.OnTheWay]: 'On the way',
  [OrderStatus.Delivered]: 'Delivered',
  [OrderStatus.Failed]: 'Not delivered',
  [OrderStatus.Cancelled]: 'Cancelled',
};

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  [VehicleType.Bicycle]: 'bicycle',
  [VehicleType.Motorcycle]: 'motorcycle',
  [VehicleType.Car]: 'car',
  [VehicleType.Van]: 'van',
};

export const statusTone = (status: OrderStatus): Tone => {
  switch (status) {
    case OrderStatus.Delivered:
      return 'delivered';
    case OrderStatus.Failed:
      return 'failed';
    case OrderStatus.Cancelled:
      return 'cancelled';
    default:
      return 'active';
  }
};

export const statusHeadline = (view: TrackingView): string => {
  const name = view.driver?.firstName ?? 'Your driver';
  switch (view.status) {
    case OrderStatus.Created:
      return 'Your order is waiting for a driver';
    case OrderStatus.Assigned:
      return `${name} will pick up your order`;
    case OrderStatus.PickedUp:
      return `${name} has your order`;
    case OrderStatus.OnTheWay:
      return `${name} is on the way`;
    case OrderStatus.Delivered:
      return 'Your order was delivered';
    case OrderStatus.Failed:
      return 'Your order could not be delivered';
    case OrderStatus.Cancelled:
      return 'Your order was cancelled';
  }
};

export const statusNote = (status: OrderStatus): string | null => {
  switch (status) {
    case OrderStatus.Failed:
      return 'Contact the sender to arrange a new delivery.';
    case OrderStatus.Cancelled:
      return 'Contact the sender if you did not expect this.';
    default:
      return null;
  }
};

export const buildStops = (view: TrackingView): Stop[] => {
  const times = new Map(view.history.map(({ status, at }) => [status, at]));
  const travelled = [...times.keys()].filter(
    (status) => status !== view.status,
  );
  const passed = travelled.map<Stop>((status) => ({
    status,
    label: STATUS_LABELS[status],
    at: times.get(status) ?? null,
    state: 'passed',
  }));
  const current: Stop = {
    status: view.status,
    label: STATUS_LABELS[view.status],
    at: times.get(view.status) ?? null,
    state: 'current',
  };
  const ahead = isFinalStatus(view.status)
    ? []
    : PATH.slice(PATH.indexOf(view.status) + 1).map<Stop>((status) => ({
        status,
        label: STATUS_LABELS[status],
        at: null,
        state: 'ahead',
      }));
  return [...passed, current, ...ahead];
};

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const distanceKm = (from: GeoPoint, to: GeoPoint): number => {
  const lat = toRadians(to.lat - from.lat) / 2;
  const lng = toRadians(to.lng - from.lng) / 2;
  const a =
    Math.sin(lat) ** 2 +
    Math.cos(toRadians(from.lat)) *
      Math.cos(toRadians(to.lat)) *
      Math.sin(lng) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
};

export const formatDistance = (km: number): { value: string; unit: string } => {
  const metres = Math.max(50, Math.round(km * 20) * 50);
  if (metres < 1000) {
    return { value: String(metres), unit: 'm' };
  }
  return {
    value: km < 10 ? km.toFixed(1) : String(Math.round(km)),
    unit: 'km',
  };
};

const TOKEN = /^[\w-]{16,64}$/;

export const readToken = (text: string): string | null => {
  const candidate =
    text.trim().split(/[?#]/)[0].replace(/\/+$/, '').split('/').pop() ?? '';
  return TOKEN.test(candidate) ? candidate : null;
};
