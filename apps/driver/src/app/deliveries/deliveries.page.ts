import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { apiErrorMessage, AuthService } from '@logistics/session';
import { OrderView } from '@logistics/shared';
import {
  catchError,
  EMPTY,
  filter,
  merge,
  Subject,
  switchMap,
  timer,
} from 'rxjs';
import { DeliveriesApi } from '../core/deliveries.api';
import { nextPlace, STATUS_LABELS } from '../core/delivery';
import { LocationSwitchComponent } from '../core/location-switch.component';

const REFRESH_MS = 20_000;

@Component({
  selector: 'driver-deliveries-page',
  imports: [RouterLink, LocationSwitchComponent],
  templateUrl: './deliveries.page.html',
  styleUrl: './deliveries.page.scss',
})
export class DeliveriesPage {
  private readonly api = inject(DeliveriesApi);
  private readonly changed = new Subject<void>();

  protected readonly auth = inject(AuthService);
  protected readonly orders = signal<OrderView[] | null>(null);
  protected readonly finished = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly labels = STATUS_LABELS;
  protected readonly place = nextPlace;

  constructor() {
    merge(
      timer(0, REFRESH_MS).pipe(filter(() => !document.hidden)),
      this.changed,
    )
      .pipe(
        switchMap(() =>
          (this.finished() ? this.api.finished() : this.api.active()).pipe(
            catchError((error: unknown) => {
              this.error.set(apiErrorMessage(error));
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((orders) => {
        this.orders.set(orders);
        this.error.set(null);
      });
  }

  protected show(finished: boolean): void {
    if (finished !== this.finished()) {
      this.finished.set(finished);
      this.orders.set(null);
      this.changed.next();
    }
  }
}
