import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { isFinalStatus, TrackingView } from '@logistics/shared';
import {
  catchError,
  EMPTY,
  exhaustMap,
  filter,
  Subject,
  switchMap,
  takeWhile,
  tap,
  timer,
  merge,
} from 'rxjs';
import {
  buildStops,
  distanceKm,
  formatDistance,
  statusHeadline,
  statusNote,
  statusTone,
  VEHICLE_LABELS,
} from '../core/journey';
import { TopBarComponent } from '../core/top-bar.component';
import { TrackingApi } from '../core/tracking.api';
import { TrackMapComponent } from './track-map.component';

const REFRESH_MS = 20_000;

const stopTime = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});

const clockTime = new Intl.DateTimeFormat('en', {
  hour: 'numeric',
  minute: '2-digit',
});

@Component({
  selector: 'tracking-track-page',
  imports: [RouterLink, TopBarComponent, TrackMapComponent],
  templateUrl: './track.page.html',
  styleUrl: './track.page.scss',
})
export class TrackPage {
  private readonly api = inject(TrackingApi);

  readonly token = input.required<string>();

  protected readonly order = signal<TrackingView | null>(null);
  protected readonly problem = signal<'missing' | 'offline' | null>(null);
  protected readonly updatedAt = signal(0);
  protected readonly retry = new Subject<void>();

  protected readonly view = computed(() => {
    const order = this.order();
    if (!order) {
      return null;
    }
    const position = order.driver?.location ?? null;
    return {
      order,
      position,
      live: !isFinalStatus(order.status),
      headline: statusHeadline(order),
      note: statusNote(order.status),
      tone: statusTone(order.status),
      vehicle: order.driver ? VEHICLE_LABELS[order.driver.vehicleType] : null,
      stops: buildStops(order),
      distance: position
        ? formatDistance(distanceKm(position, order.dropoffLocation))
        : null,
    };
  });

  constructor() {
    toObservable(this.token)
      .pipe(
        tap(() => {
          this.order.set(null);
          this.problem.set(null);
        }),
        switchMap((token) =>
          merge(timer(0, REFRESH_MS), this.retry).pipe(
            takeWhile(() => !this.finished()),
            filter(() => !this.order() || !document.hidden),
            exhaustMap(() =>
              this.api.get(token).pipe(
                catchError((error: unknown) => {
                  this.fail(error);
                  return EMPTY;
                }),
              ),
            ),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((order) => {
        this.updatedAt.set(Date.now());
        this.order.set(order);
        this.problem.set(null);
      });
  }

  protected time(value: string): string {
    return stopTime.format(new Date(value));
  }

  protected clock(value: number): string {
    return clockTime.format(value);
  }

  private finished(): boolean {
    const order = this.order();
    return (
      this.problem() === 'missing' || (!!order && isFinalStatus(order.status))
    );
  }

  private fail(error: unknown): void {
    const missing = error instanceof HttpErrorResponse && error.status === 404;
    if (missing) {
      this.order.set(null);
    }
    this.problem.set(missing ? 'missing' : 'offline');
  }
}
