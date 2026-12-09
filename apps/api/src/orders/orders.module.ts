import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriversModule } from '../drivers/drivers.module';
import { OrderEvent } from './order-event.entity';
import { Order } from './order.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { TrackingController } from './tracking.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderEvent]), DriversModule],
  controllers: [OrdersController, TrackingController],
  providers: [OrdersService],
})
export class OrdersModule {}
