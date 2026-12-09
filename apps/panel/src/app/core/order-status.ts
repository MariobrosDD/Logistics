import {
  DriverStatus,
  OrderStatus,
  UserRole,
  VehicleType,
} from '@logistics/shared';

export type Tone =
  | 'neutral'
  | 'info'
  | 'warning'
  | 'progress'
  | 'success'
  | 'danger';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.Created]: 'Created',
  [OrderStatus.Assigned]: 'Assigned',
  [OrderStatus.PickedUp]: 'Picked up',
  [OrderStatus.OnTheWay]: 'On the way',
  [OrderStatus.Delivered]: 'Delivered',
  [OrderStatus.Failed]: 'Failed',
  [OrderStatus.Cancelled]: 'Cancelled',
};

export const ORDER_STATUS_TONES: Record<OrderStatus, Tone> = {
  [OrderStatus.Created]: 'neutral',
  [OrderStatus.Assigned]: 'info',
  [OrderStatus.PickedUp]: 'warning',
  [OrderStatus.OnTheWay]: 'progress',
  [OrderStatus.Delivered]: 'success',
  [OrderStatus.Failed]: 'danger',
  [OrderStatus.Cancelled]: 'danger',
};

export const TONE_COLORS: Record<Tone, string> = {
  neutral: '#64748b',
  info: '#2563eb',
  warning: '#d97706',
  progress: '#7c3aed',
  success: '#16a34a',
  danger: '#dc2626',
};

export const STATUS_ACTION_LABELS: Partial<Record<OrderStatus, string>> = {
  [OrderStatus.PickedUp]: 'Mark picked up',
  [OrderStatus.OnTheWay]: 'Mark on the way',
  [OrderStatus.Delivered]: 'Mark delivered',
  [OrderStatus.Failed]: 'Mark failed',
  [OrderStatus.Cancelled]: 'Cancel order',
};

export const DRIVER_STATUS_LABELS: Record<DriverStatus, string> = {
  [DriverStatus.Available]: 'Available',
  [DriverStatus.Busy]: 'Busy',
  [DriverStatus.Offline]: 'Offline',
};

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  [VehicleType.Bicycle]: 'Bicycle',
  [VehicleType.Motorcycle]: 'Motorcycle',
  [VehicleType.Car]: 'Car',
  [VehicleType.Van]: 'Van',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.Admin]: 'Admin',
  [UserRole.Operator]: 'Operator',
  [UserRole.Driver]: 'Driver',
};

export const statusColor = (status: OrderStatus): string =>
  TONE_COLORS[ORDER_STATUS_TONES[status]];

export const activeOrdersLabel = (count: number): string =>
  count === 1 ? '1 active order' : `${count} active orders`;
