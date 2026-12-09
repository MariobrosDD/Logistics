import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DriverView, OrderStatus, OrderView, Page } from '@logistica/shared';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../../core/api/api-error';
import { OrdersApi } from '../../core/api/orders.api';
import {
  activeOrdersLabel,
  ORDER_STATUS_LABELS,
  statusColor,
} from '../../core/order-status';
import { MapComponent, MapMarker } from '../../shared/map/map.component';
import { TimeAgoPipe } from '../../shared/pipes/date-time.pipe';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

const PAGE_SIZE = 10;

interface Filter {
  label: string;
  status: OrderStatus | null;
}

@Component({
  selector: 'panel-orders-page',
  imports: [RouterLink, MapComponent, StatusBadgeComponent, TimeAgoPipe],
  templateUrl: './orders.page.html',
  styleUrl: './orders.page.scss',
})
export class OrdersPage {
  private readonly api = inject(OrdersApi);
  private readonly router = inject(Router);

  protected readonly filters: Filter[] = [
    { label: 'Todos', status: null },
    ...Object.values(OrderStatus).map((status) => ({
      label: ORDER_STATUS_LABELS[status],
      status,
    })),
  ];

  protected readonly status = signal<OrderStatus | null>(null);
  protected readonly page = signal(1);
  protected readonly result = signal<Page<OrderView> | null>(null);
  protected readonly drivers = signal<DriverView[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly hovered = signal<string | null>(null);

  protected readonly totalPages = computed(() => {
    const result = this.result();
    return result ? Math.max(1, Math.ceil(result.total / result.limit)) : 1;
  });

  protected readonly markers = computed<MapMarker[]>(() => [
    ...(this.result()?.items ?? []).map((order) => ({
      id: order.id,
      position: order.dropoff.location,
      color: statusColor(order.status),
      label: `${order.code} · ${order.dropoff.address}`,
    })),
    ...this.drivers().flatMap((driver) =>
      driver.lastLocation
        ? [
            {
              id: `driver-${driver.id}`,
              position: driver.lastLocation,
              color: '#facc15',
              label: `${driver.fullName} · ${activeOrdersLabel(driver.activeOrders)}`,
              kind: 'vehicle' as const,
            },
          ]
        : [],
    ),
  ]);

  constructor() {
    this.load();
  }

  protected selectStatus(status: OrderStatus | null): void {
    this.status.set(status);
    this.page.set(1);
    this.load();
  }

  protected goToPage(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected open(id: string): void {
    if (!id.startsWith('driver-')) {
      void this.router.navigate(['/pedidos', id]);
    }
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      orders: this.api.list({
        status: this.status(),
        page: this.page(),
        limit: PAGE_SIZE,
      }),
      drivers: this.api.drivers(),
    }).subscribe({
      next: ({ orders, drivers }) => {
        this.result.set(orders);
        this.drivers.set(drivers);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
