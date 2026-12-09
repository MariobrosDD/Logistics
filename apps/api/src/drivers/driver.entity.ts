import { DriverStatus, VehicleType } from '@logistica/shared';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
} from 'typeorm';
import type { Point } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { pointColumn } from '../common/entities/geography';
import { Organization } from '../organizations/organization.entity';
import { User } from '../users/user.entity';

@Entity('drivers')
export class Driver extends BaseEntity {
  @Index()
  @Column({ name: 'organization_id', type: 'uuid' })
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ length: 30, nullable: true })
  phone: string | null;

  @Column({
    name: 'vehicle_type',
    type: 'enum',
    enum: VehicleType,
    enumName: 'vehicle_type',
    default: VehicleType.Motorcycle,
  })
  vehicleType: VehicleType;

  @Column({ name: 'license_plate', length: 20, nullable: true })
  licensePlate: string | null;

  @Column({
    type: 'enum',
    enum: DriverStatus,
    enumName: 'driver_status',
    default: DriverStatus.Offline,
  })
  status: DriverStatus;

  @Index({ spatial: true })
  @Column(pointColumn('last_location', { nullable: true }))
  lastLocation: Point | null;

  @Column({ name: 'last_seen_at', type: 'timestamptz', nullable: true })
  lastSeenAt: Date | null;
}
