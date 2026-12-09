import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { User } from '../users/user.entity';

@Entity('organizations')
export class Organization extends BaseEntity {
  @Column({ length: 120 })
  name: string;

  @Column({ length: 140, unique: true })
  slug: string;

  @OneToMany(() => User, (user) => user.organization)
  users: User[];
}
