import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  GeoPoint,
  OrderDetail,
  OrderStatus,
  OrderView,
  Page,
} from '@logistics/shared';
import { forkJoin, map, Observable } from 'rxjs';

const ACTIVE = [
  OrderStatus.OnTheWay,
  OrderStatus.PickedUp,
  OrderStatus.Assigned,
];

const FINISHED = [OrderStatus.Delivered, OrderStatus.Failed];

@Injectable({ providedIn: 'root' })
export class DeliveriesApi {
  private readonly http = inject(HttpClient);

  active(): Observable<OrderView[]> {
    return this.withStatuses(ACTIVE, 100);
  }

  finished(): Observable<OrderView[]> {
    return this.withStatuses(FINISHED, 20).pipe(
      map((orders) =>
        orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      ),
    );
  }

  get(id: string): Observable<OrderDetail> {
    return this.http.get<OrderDetail>(`/api/orders/${id}`);
  }

  updateStatus(
    id: string,
    status: OrderStatus,
    location: GeoPoint | null,
  ): Observable<OrderDetail> {
    return this.http.patch<OrderDetail>(`/api/orders/${id}/status`, {
      status,
      ...(location ? { location } : {}),
    });
  }

  reportLocation(location: GeoPoint): Observable<void> {
    return this.http.put<void>('/api/drivers/me/location', location);
  }

  private withStatuses(
    statuses: OrderStatus[],
    limit: number,
  ): Observable<OrderView[]> {
    return forkJoin(
      statuses.map((status) =>
        this.http.get<Page<OrderView>>('/api/orders', {
          params: { status, limit },
        }),
      ),
    ).pipe(map((pages) => pages.flatMap((page) => page.items)));
  }
}
