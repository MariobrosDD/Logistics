import { OrderStatus } from './order-status';
import { UserRole } from './user-role';

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.Created]: [OrderStatus.Assigned, OrderStatus.Cancelled],
  [OrderStatus.Assigned]: [
    OrderStatus.Assigned,
    OrderStatus.PickedUp,
    OrderStatus.Cancelled,
  ],
  [OrderStatus.PickedUp]: [
    OrderStatus.OnTheWay,
    OrderStatus.Failed,
    OrderStatus.Cancelled,
  ],
  [OrderStatus.OnTheWay]: [
    OrderStatus.Delivered,
    OrderStatus.Failed,
    OrderStatus.Cancelled,
  ],
  [OrderStatus.Delivered]: [],
  [OrderStatus.Failed]: [],
  [OrderStatus.Cancelled]: [],
};

const DRIVER_TARGETS: OrderStatus[] = [
  OrderStatus.PickedUp,
  OrderStatus.OnTheWay,
  OrderStatus.Delivered,
  OrderStatus.Failed,
];

export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  OrderStatus.Assigned,
  OrderStatus.PickedUp,
  OrderStatus.OnTheWay,
];

export const isFinalStatus = (status: OrderStatus): boolean =>
  TRANSITIONS[status].length === 0;

export const canTransition = (from: OrderStatus, to: OrderStatus): boolean =>
  TRANSITIONS[from].includes(to);

export const canAssign = (status: OrderStatus): boolean =>
  canTransition(status, OrderStatus.Assigned);

export const allowedTargetsFor = (
  role: UserRole,
  from: OrderStatus,
): OrderStatus[] =>
  TRANSITIONS[from].filter(
    (to) =>
      to !== OrderStatus.Assigned &&
      (role !== UserRole.Driver || DRIVER_TARGETS.includes(to)),
  );
