import {
  OrderDetail,
  OrderEventView,
  OrderStatus,
  OrderView,
  TrackingView,
} from '@logistica/shared';
import { fromPoint } from '../common/geo';
import { toDriverSummary } from '../drivers/driver-view';
import { OrderEvent } from './order-event.entity';
import { Order } from './order.entity';

const LIVE_STATUSES = [OrderStatus.PickedUp, OrderStatus.OnTheWay];

export const toOrderView = (order: Order): OrderView => ({
  id: order.id,
  code: order.code,
  status: order.status,
  recipientName: order.recipientName,
  recipientPhone: order.recipientPhone,
  pickup: {
    address: order.pickupAddress,
    location: fromPoint(order.pickupLocation),
  },
  dropoff: {
    address: order.dropoffAddress,
    location: fromPoint(order.dropoffLocation),
  },
  instructions: order.instructions,
  driver: order.driver ? toDriverSummary(order.driver) : null,
  trackingToken: order.trackingToken,
  createdAt: order.createdAt.toISOString(),
  assignedAt: order.assignedAt?.toISOString() ?? null,
  deliveredAt: order.deliveredAt?.toISOString() ?? null,
});

export const toOrderEventView = (event: OrderEvent): OrderEventView => ({
  id: event.id,
  status: event.status,
  location: fromPoint(event.location),
  createdBy: event.createdBy
    ? { id: event.createdBy.id, fullName: event.createdBy.fullName }
    : null,
  createdAt: event.createdAt.toISOString(),
});

export const toOrderDetail = (order: Order): OrderDetail => ({
  ...toOrderView(order),
  events: [...(order.events ?? [])]
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map(toOrderEventView),
});

export const toTrackingView = (order: Order): TrackingView => ({
  code: order.code,
  status: order.status,
  dropoffAddress: order.dropoffAddress,
  dropoffLocation: fromPoint(order.dropoffLocation),
  driver: order.driver
    ? {
        firstName: order.driver.user.fullName.split(' ')[0],
        vehicleType: order.driver.vehicleType,
        location: LIVE_STATUSES.includes(order.status)
          ? fromPoint(order.driver.lastLocation)
          : null,
      }
    : null,
  history: [...(order.events ?? [])]
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map((event) => ({
      status: event.status,
      at: event.createdAt.toISOString(),
    })),
  createdAt: order.createdAt.toISOString(),
  deliveredAt: order.deliveredAt?.toISOString() ?? null,
});
