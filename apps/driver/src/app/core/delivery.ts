import {
  allowedTargetsFor,
  OrderStatus,
  OrderView,
  Place,
  UserRole,
} from '@logistics/shared';

export const STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.Created]: 'Created',
  [OrderStatus.Assigned]: 'To pick up',
  [OrderStatus.PickedUp]: 'Picked up',
  [OrderStatus.OnTheWay]: 'On the way',
  [OrderStatus.Delivered]: 'Delivered',
  [OrderStatus.Failed]: 'Not delivered',
  [OrderStatus.Cancelled]: 'Cancelled',
};

export interface Step {
  status: OrderStatus;
  label: string;
  confirm?: { question: string; label: string };
}

const STEPS: Partial<Record<OrderStatus, Step>> = {
  [OrderStatus.PickedUp]: {
    status: OrderStatus.PickedUp,
    label: 'Mark as picked up',
  },
  [OrderStatus.OnTheWay]: {
    status: OrderStatus.OnTheWay,
    label: 'Start delivery',
  },
  [OrderStatus.Delivered]: {
    status: OrderStatus.Delivered,
    label: 'Mark as delivered',
    confirm: {
      question: "Did you hand over this order? You can't change this later.",
      label: 'Delivered',
    },
  },
  [OrderStatus.Failed]: {
    status: OrderStatus.Failed,
    label: "I can't deliver it",
    confirm: {
      question:
        "Close this order as not delivered? You can't change this later.",
      label: 'Not delivered',
    },
  },
};

export const nextStep = (status: OrderStatus): Step | null => {
  const target = allowedTargetsFor(UserRole.Driver, status).find(
    (item) => item !== OrderStatus.Failed,
  );
  return target ? (STEPS[target] ?? null) : null;
};

export const failStep = (status: OrderStatus): Step | null =>
  allowedTargetsFor(UserRole.Driver, status).includes(OrderStatus.Failed)
    ? (STEPS[OrderStatus.Failed] ?? null)
    : null;

export const nextPlace = (order: OrderView): { label: string; place: Place } =>
  order.status === OrderStatus.Assigned
    ? { label: 'Pick up at', place: order.pickup }
    : { label: 'Deliver to', place: order.dropoff };

export const directionsUrl = ({ location }: Place): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;

export const phoneUrl = (phone: string): string =>
  `tel:${phone.replace(/[^\d+]/g, '')}`;
