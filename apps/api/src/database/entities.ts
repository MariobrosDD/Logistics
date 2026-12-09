import { Driver } from '../drivers/driver.entity';
import { OrderEvent } from '../orders/order-event.entity';
import { Order } from '../orders/order.entity';
import { Organization } from '../organizations/organization.entity';
import { User } from '../users/user.entity';

export const entities = [Organization, User, Driver, Order, OrderEvent];
