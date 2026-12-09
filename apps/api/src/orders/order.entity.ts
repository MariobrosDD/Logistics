import { OrderStatus } from '@logistics/shared';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import type { Point } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { pointColumn } from '../common/entities/geography';
import { Driver } from '../drivers/driver.entity';
import { Organization } from '../organizations/organization.entity';
import { OrderEvent } from './order-event.entity';

@Entity('orders')
@Index(['organizationId', 'status'])
export class Order extends BaseEntity {
  @Column({ name: 'organization_id', type: 'uuid' })
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column({ length: 20, unique: true })
  code: string;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    enumName: 'order_status',
    default: OrderStatus.Created,
  })
  status: OrderStatus;

  @Column({ name: 'recipient_name', length: 120 })
  recipientName: string;

  @Column({ name: 'recipient_phone', length: 30 })
  recipientPhone: string;

  @Column({ name: 'pickup_address', length: 255 })
  pickupAddress: string;

  @Index({ spatial: true })
  @Column(pointColumn('pickup_location'))
  pickupLocation: Point;

  @Column({ name: 'dropoff_address', length: 255 })
  dropoffAddress: string;

  @Index({ spatial: true })
  @Column(pointColumn('dropoff_location'))
  dropoffLocation: Point;

  @Column({ type: 'text', nullable: true })
  instructions: string | null;

  @Index()
  @Column({ name: 'driver_id', type: 'uuid', nullable: true })
  driverId: string | null;

  @ManyToOne(() => Driver, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'driver_id' })
  driver: Driver | null;

  @Column({ name: 'tracking_token', length: 64, unique: true })
  trackingToken: string;

  @Column({ name: 'assigned_at', type: 'timestamptz', nullable: true })
  assignedAt: Date | null;

  @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
  deliveredAt: Date | null;

  @OneToMany(() => OrderEvent, (event) => event.order)
  events: OrderEvent[];
}
