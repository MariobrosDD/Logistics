import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OrderDetail, OrderStatus } from '@logistics/shared';
import { of, throwError } from 'rxjs';
import { DeliveriesApi } from '../core/deliveries.api';
import { LocationService } from '../core/location.service';
import { DeliveryPage } from './delivery.page';

const order = (status: OrderStatus): OrderDetail => ({
  id: 'o1',
  code: 'ORD-ABCD2345',
  status,
  recipientName: 'Jorge Medina',
  recipientPhone: '+54 11 5555-0104',
  pickup: { address: 'Warehouse', location: { lat: 1, lng: 2 } },
  dropoff: { address: 'Home', location: { lat: 3, lng: 4 } },
  instructions: null,
  driver: null,
  trackingToken: 'token',
  createdAt: '2026-12-09T10:00:00.000Z',
  assignedAt: null,
  deliveredAt: null,
  events: [],
});

describe('DeliveryPage', () => {
  const get = vi.fn();
  const updateStatus = vi.fn();
  const point = { lat: 5, lng: 6 };
  let fixture: ComponentFixture<DeliveryPage>;
  let element: HTMLElement;

  const open = (status: OrderStatus) => {
    get.mockReturnValue(of(order(status)));
    fixture = TestBed.createComponent(DeliveryPage);
    fixture.componentRef.setInput('id', 'o1');
    fixture.detectChanges();
    fixture.detectChanges();
    element = fixture.nativeElement;
  };
  const press = (label: string) => {
    const button = [...element.querySelectorAll('button')].find((item) =>
      item.textContent?.includes(label),
    );
    button?.click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    get.mockReset();
    updateStatus.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DeliveriesApi, useValue: { get, updateStatus } },
        { provide: LocationService, useValue: { point: signal(point) } },
      ],
    });
  });

  it('picks up with one tap and sends the position', () => {
    updateStatus.mockReturnValue(of(order(OrderStatus.PickedUp)));
    open(OrderStatus.Assigned);
    press('Mark as picked up');
    expect(updateStatus).toHaveBeenCalledWith(
      'o1',
      OrderStatus.PickedUp,
      point,
    );
    expect(element.querySelector('h1')?.textContent).toContain('Home');
  });

  it('asks before closing the delivery', () => {
    updateStatus.mockReturnValue(of(order(OrderStatus.Delivered)));
    open(OrderStatus.OnTheWay);
    press('Mark as delivered');
    expect(updateStatus).not.toHaveBeenCalled();
    press('Delivered');
    expect(updateStatus).toHaveBeenCalledOnce();
    expect(element.querySelector('.actions')).toBeNull();
  });

  it('explains that the delivery was given to someone else', () => {
    updateStatus.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 404 })),
    );
    open(OrderStatus.Assigned);
    press('Mark as picked up');
    expect(element.textContent).toContain('no longer assigned to you');
  });
});
