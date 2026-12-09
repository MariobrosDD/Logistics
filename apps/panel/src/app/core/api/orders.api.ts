import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  DriverView,
  GeoPoint,
  OrderDetail,
  OrderStatus,
  OrderView,
  Page,
  PlaceInput,
} from '@logistica/shared';
import { Observable } from 'rxjs';

export interface NewOrder {
  recipientName: string;
  recipientPhone: string;
  pickup: PlaceInput;
  dropoff: PlaceInput;
  instructions?: string;
}

export interface OrderFilters {
  status: OrderStatus | null;
  page: number;
  limit: number;
}

@Injectable({ providedIn: 'root' })
export class OrdersApi {
  private readonly http = inject(HttpClient);

  list(filters: OrderFilters): Observable<Page<OrderView>> {
    let params = new HttpParams()
      .set('page', filters.page)
      .set('limit', filters.limit);
    if (filters.status) {
      params = params.set('status', filters.status);
    }
    return this.http.get<Page<OrderView>>('/api/orders', { params });
  }

  get(id: string): Observable<OrderDetail> {
    return this.http.get<OrderDetail>(`/api/orders/${id}`);
  }

  create(order: NewOrder): Observable<OrderDetail> {
    return this.http.post<OrderDetail>('/api/orders', order);
  }

  assign(id: string, driverId: string): Observable<OrderDetail> {
    return this.http.post<OrderDetail>(`/api/orders/${id}/assign`, {
      driverId,
    });
  }

  updateStatus(
    id: string,
    status: OrderStatus,
    location?: GeoPoint,
  ): Observable<OrderDetail> {
    return this.http.patch<OrderDetail>(`/api/orders/${id}/status`, {
      status,
      location,
    });
  }

  drivers(): Observable<DriverView[]> {
    return this.http.get<DriverView[]>('/api/drivers');
  }
}
