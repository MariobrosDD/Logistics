import { DriverSummary, DriverView } from '@logistica/shared';
import { fromPoint } from '../common/geo';
import { Driver } from './driver.entity';

export const toDriverSummary = (driver: Driver): DriverSummary => ({
  id: driver.id,
  fullName: driver.user.fullName,
  phone: driver.phone,
  vehicleType: driver.vehicleType,
});

export const toDriverView = (
  driver: Driver,
  activeOrders: number,
): DriverView => ({
  ...toDriverSummary(driver),
  userId: driver.userId,
  email: driver.user.email,
  licensePlate: driver.licensePlate,
  status: driver.status,
  lastLocation: fromPoint(driver.lastLocation),
  lastSeenAt: driver.lastSeenAt?.toISOString() ?? null,
  activeOrders,
});
