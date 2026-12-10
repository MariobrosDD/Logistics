import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '@logistics/session';
import { isFinalStatus, OrderDetail } from '@logistics/shared';
import { DeliveriesApi } from '../core/deliveries.api';
import {
  directionsUrl,
  failStep,
  nextPlace,
  nextStep,
  phoneUrl,
  STATUS_LABELS,
  Step,
} from '../core/delivery';
import { LocationService } from '../core/location.service';

const hasStatus = (error: unknown, status: number): boolean =>
  error instanceof HttpErrorResponse && error.status === status;

@Component({
  selector: 'driver-delivery-page',
  imports: [RouterLink],
  templateUrl: './delivery.page.html',
  styleUrl: './delivery.page.scss',
})
export class DeliveryPage {
  readonly id = input.required<string>();

  private readonly api = inject(DeliveriesApi);
  private readonly location = inject(LocationService);

  protected readonly order = signal<OrderDetail | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly asking = signal<Step | null>(null);

  protected readonly view = computed(() => {
    const order = this.order();
    if (!order) {
      return null;
    }
    const next = nextPlace(order);
    return {
      order,
      next,
      status: STATUS_LABELS[order.status],
      closed: isFinalStatus(order.status),
      directions: directionsUrl(next.place),
      phone: phoneUrl(order.recipientPhone),
      firstName: order.recipientName.split(' ')[0],
      step: nextStep(order.status),
      fail: failStep(order.status),
    };
  });

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => this.load(id));
    });
  }

  protected choose(step: Step): void {
    if (step.confirm) {
      this.asking.set(step);
    } else {
      this.send(step);
    }
  }

  protected send(step: Step): void {
    const order = this.order();
    if (!order || this.busy()) {
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    this.api
      .updateStatus(order.id, step.status, this.location.point())
      .subscribe({
        next: (updated) => {
          this.order.set(updated);
          this.settle();
        },
        error: (error: unknown) => {
          this.settle();
          this.fail(error);
          if (hasStatus(error, 409)) {
            this.load(order.id);
          }
        },
      });
  }

  private settle(): void {
    this.asking.set(null);
    this.busy.set(false);
  }

  private load(id: string): void {
    this.api.get(id).subscribe({
      next: (order) => this.order.set(order),
      error: (error: unknown) => this.fail(error),
    });
  }

  private fail(error: unknown): void {
    if (hasStatus(error, 404)) {
      this.order.set(null);
      this.error.set('This delivery is no longer assigned to you.');
    } else if (hasStatus(error, 409)) {
      this.error.set('This order changed in the meantime. Check its status.');
    } else {
      this.error.set(apiErrorMessage(error));
    }
  }
}
