import {
  DriverStatus,
  OrderStatus,
  UserRole,
  VehicleType,
} from '@logistica/shared';

export type Tone =
  | 'neutral'
  | 'info'
  | 'warning'
  | 'progress'
  | 'success'
  | 'danger';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.Created]: 'Creado',
  [OrderStatus.Assigned]: 'Asignado',
  [OrderStatus.PickedUp]: 'Retirado',
  [OrderStatus.OnTheWay]: 'En camino',
  [OrderStatus.Delivered]: 'Entregado',
  [OrderStatus.Failed]: 'Fallido',
  [OrderStatus.Cancelled]: 'Cancelado',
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
  [OrderStatus.PickedUp]: 'Marcar retirado',
  [OrderStatus.OnTheWay]: 'Marcar en camino',
  [OrderStatus.Delivered]: 'Marcar entregado',
  [OrderStatus.Failed]: 'Marcar fallido',
  [OrderStatus.Cancelled]: 'Cancelar pedido',
};

export const DRIVER_STATUS_LABELS: Record<DriverStatus, string> = {
  [DriverStatus.Available]: 'Disponible',
  [DriverStatus.Busy]: 'Ocupado',
  [DriverStatus.Offline]: 'Desconectado',
};

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  [VehicleType.Bicycle]: 'Bicicleta',
  [VehicleType.Motorcycle]: 'Moto',
  [VehicleType.Car]: 'Auto',
  [VehicleType.Van]: 'Camioneta',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.Admin]: 'Administrador',
  [UserRole.Operator]: 'Operador',
  [UserRole.Driver]: 'Repartidor',
};

export const statusColor = (status: OrderStatus): string =>
  TONE_COLORS[ORDER_STATUS_TONES[status]];

export const activeOrdersLabel = (count: number): string =>
  count === 1 ? '1 pedido activo' : `${count} pedidos activos`;
