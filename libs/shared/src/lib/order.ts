import { DriverStatus } from './driver-status';
import { GeoPoint } from './geo';
import { OrderStatus } from './order-status';
import { VehicleType } from './vehicle-type';

export interface PlaceInput {
  address: string;
  lat: number;
  lng: number;
}

export interface Place {
  address: string;
  location: GeoPoint;
}

export interface DriverSummary {
  id: string;
  fullName: string;
  phone: string | null;
  vehicleType: VehicleType;
}

export interface DriverView extends DriverSummary {
  userId: string;
  email: string;
  licensePlate: string | null;
  status: DriverStatus;
  lastLocation: GeoPoint | null;
  lastSeenAt: string | null;
  activeOrders: number;
}

export interface OrderEventView {
  id: string;
  status: OrderStatus;
  location: GeoPoint | null;
  createdBy: { id: string; fullName: string } | null;
  createdAt: string;
}

export interface OrderView {
  id: string;
  code: string;
  status: OrderStatus;
  recipientName: string;
  recipientPhone: string;
  pickup: Place;
  dropoff: Place;
  instructions: string | null;
  driver: DriverSummary | null;
  trackingToken: string;
  createdAt: string;
  assignedAt: string | null;
  deliveredAt: string | null;
}

export interface OrderDetail extends OrderView {
  events: OrderEventView[];
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface TrackingView {
  code: string;
  status: OrderStatus;
  dropoffAddress: string;
  dropoffLocation: GeoPoint;
  driver: {
    firstName: string;
    vehicleType: VehicleType;
    location: GeoPoint | null;
  } | null;
  history: { status: OrderStatus; at: string }[];
  createdAt: string;
  deliveredAt: string | null;
}
