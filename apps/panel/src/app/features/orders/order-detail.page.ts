import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  allowedTargetsFor,
  canAssign,
  DriverView,
  OrderDetail,
  OrderStatus,
} from '@logistics/shared';
import { Observable } from 'rxjs';
import { apiErrorMessage } from '../../core/api/api-error';
import { OrdersApi } from '../../core/api/orders.api';
import { AuthService } from '../../core/auth/auth.service';
import {
  activeOrdersLabel,
  ORDER_STATUS_LABELS,
  STATUS_ACTION_LABELS,
  statusColor,
  VEHICLE_LABELS,
} from '../../core/order-status';
import {
  MapComponent,
  MapLine,
  MapMarker,
} from '../../shared/map/map.component';
import { DateTimePipe, TimeAgoPipe } from '../../shared/pipes/date-time.pipe';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { TrackingLinkComponent } from './tracking-link.component';

@Component({
  selector: 'panel-order-detail-page',
  imports: [
    FormsModule,
    RouterLink,
    MapComponent,
    StatusBadgeComponent,
    TrackingLinkComponent,
    DateTimePipe,
    TimeAgoPipe,
  ],
  templateUrl: './order-detail.page.html',
  styleUrl: './order-detail.page.scss',
})
export class OrderDetailPage {
  readonly id = input.required<string>();

  private readonly api = inject(OrdersApi);
  private readonly auth = inject(AuthService);

  protected readonly order = signal<OrderDetail | null>(null);
  protected readonly drivers = signal<DriverView[]>([]);
  protected readonly selectedDriver = signal('');
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(null);

  protected readonly statusLabels = ORDER_STATUS_LABELS;
  protected readonly vehicleLabels = VEHICLE_LABELS;
  protected readonly activeLabel = activeOrdersLabel;

  protected readonly assignable = computed(() => {
    const order = this.order();
    return !!order && canAssign(order.status);
  });

  protected readonly actions = computed(() => {
    const order = this.order();
    const user = this.auth.user();
    if (!order || !user) {
      return [];
    }
    return allowedTargetsFor(user.role, order.status).map((status) => ({
      status,
      label: STATUS_ACTION_LABELS[status] ?? ORDER_STATUS_LABELS[status],
      danger: status === OrderStatus.Cancelled || status === OrderStatus.Failed,
    }));
  });

  protected readonly assignedDriver = computed(() => {
    const driverId = this.order()?.driver?.id;
    return this.drivers().find((driver) => driver.id === driverId) ?? null;
  });

  protected readonly markers = computed<MapMarker[]>(() => {
    const order = this.order();
    if (!order) {
      return [];
    }
    const markers: MapMarker[] = [
      {
        id: 'pickup',
        position: order.pickup.location,
        color: '#000000',
        label: `Pickup · ${order.pickup.address}`,
      },
      {
        id: 'dropoff',
        position: order.dropoff.location,
        color: statusColor(order.status),
        label: `Drop-off · ${order.dropoff.address}`,
      },
    ];
    const driver = this.assignedDriver();
    if (driver?.lastLocation) {
      markers.push({
        id: 'driver',
        position: driver.lastLocation,
        color: '#ffffff',
        label: driver.fullName,
        kind: 'vehicle',
      });
    }
    return markers;
  });

  protected readonly lines = computed<MapLine[]>(() => {
    const order = this.order();
    return order
      ? [
          {
            from: order.pickup.location,
            to: order.dropoff.location,
            color: '#737373',
          },
        ]
      : [];
  });

  constructor() {
    effect(() => this.load(this.id()));
  }

  protected assign(): void {
    const order = this.order();
    const driverId = this.selectedDriver();
    if (!order || !driverId) {
      return;
    }
    this.run(this.api.assign(order.id, driverId), 'Order assigned.');
  }

  protected changeStatus(status: OrderStatus): void {
    const order = this.order();
    if (!order) {
      return;
    }
    if (
      status === OrderStatus.Cancelled &&
      !confirm(`Cancel order ${order.code}? This cannot be undone.`)
    ) {
      return;
    }
    this.run(
      this.api.updateStatus(order.id, status),
      `Status updated to ${ORDER_STATUS_LABELS[status]}.`,
    );
  }

  private load(id: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.get(id).subscribe({
      next: (order) => {
        this.order.set(order);
        this.selectedDriver.set(order.driver?.id ?? '');
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
    this.api.drivers().subscribe({
      next: (drivers) => this.drivers.set(drivers),
      error: () => this.drivers.set([]),
    });
  }

  private run(request: Observable<OrderDetail>, success: string): void {
    this.busy.set(true);
    this.error.set(null);
    this.notice.set(null);
    request.subscribe({
      next: (order) => {
        this.order.set(order);
        this.selectedDriver.set(order.driver?.id ?? '');
        this.notice.set(success);
        this.busy.set(false);
        this.api.drivers().subscribe((drivers) => this.drivers.set(drivers));
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.busy.set(false);
        this.load(this.id());
      },
    });
  }
}
