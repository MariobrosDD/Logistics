import { Component, computed, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { GeoPoint } from '@logistica/shared';
import { apiErrorMessage } from '../../core/api/api-error';
import { OrdersApi } from '../../core/api/orders.api';
import {
  MapComponent,
  MapLine,
  MapMarker,
} from '../../shared/map/map.component';

type Target = 'pickup' | 'dropoff';

const LAST_PICKUP_KEY = 'logistica.panel.lastPickup';

interface StoredPickup {
  address: string;
  location: GeoPoint;
}

const readLastPickup = (): StoredPickup | null => {
  try {
    return JSON.parse(localStorage.getItem(LAST_PICKUP_KEY) ?? 'null');
  } catch {
    return null;
  }
};

const PICKUP_COLOR = '#0f172a';
const DROPOFF_COLOR = '#4f46e5';

@Component({
  selector: 'panel-order-create-page',
  imports: [ReactiveFormsModule, RouterLink, MapComponent],
  templateUrl: './order-create.page.html',
  styleUrl: './order-create.page.scss',
})
export class OrderCreatePage {
  private readonly api = inject(OrdersApi);
  private readonly router = inject(Router);
  private readonly lastPickup = readLastPickup();

  protected readonly target = signal<Target>(
    this.lastPickup ? 'dropoff' : 'pickup',
  );
  protected readonly pickup = signal<GeoPoint | null>(
    this.lastPickup?.location ?? null,
  );
  protected readonly dropoff = signal<GeoPoint | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    recipientName: ['', [Validators.required, Validators.minLength(2)]],
    recipientPhone: [
      '',
      [Validators.required, Validators.pattern(/^\+?[\d\s()-]{6,30}$/)],
    ],
    pickupAddress: [
      this.lastPickup?.address ?? '',
      [Validators.required, Validators.minLength(3)],
    ],
    dropoffAddress: ['', [Validators.required, Validators.minLength(3)]],
    instructions: ['', Validators.maxLength(500)],
  });

  protected readonly markers = computed<MapMarker[]>(() => {
    const markers: MapMarker[] = [];
    const pickup = this.pickup();
    const dropoff = this.dropoff();
    if (pickup) {
      markers.push({
        id: 'pickup',
        position: pickup,
        color: PICKUP_COLOR,
        label: 'Retiro',
      });
    }
    if (dropoff) {
      markers.push({
        id: 'dropoff',
        position: dropoff,
        color: DROPOFF_COLOR,
        label: 'Entrega',
      });
    }
    return markers;
  });

  protected readonly lines = computed<MapLine[]>(() => {
    const pickup = this.pickup();
    const dropoff = this.dropoff();
    return pickup && dropoff
      ? [{ from: pickup, to: dropoff, color: DROPOFF_COLOR }]
      : [];
  });

  protected readonly canSubmit = computed(
    () => !!this.pickup() && !!this.dropoff() && !this.saving(),
  );

  protected placePoint(point: GeoPoint): void {
    if (this.target() === 'pickup') {
      this.pickup.set(point);
      if (!this.dropoff()) {
        this.target.set('dropoff');
      }
    } else {
      this.dropoff.set(point);
    }
  }

  protected submit(): void {
    const pickup = this.pickup();
    const dropoff = this.dropoff();
    this.form.markAllAsTouched();
    if (this.form.invalid || !pickup || !dropoff || this.saving()) {
      return;
    }
    const value = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.api
      .create({
        recipientName: value.recipientName,
        recipientPhone: value.recipientPhone,
        pickup: { address: value.pickupAddress, ...pickup },
        dropoff: { address: value.dropoffAddress, ...dropoff },
        instructions: value.instructions || undefined,
      })
      .subscribe({
        next: (order) => {
          localStorage.setItem(
            LAST_PICKUP_KEY,
            JSON.stringify({ address: value.pickupAddress, location: pickup }),
          );
          void this.router.navigate(['/pedidos', order.id]);
        },
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error));
          this.saving.set(false);
        },
      });
  }

  protected invalid(control: keyof typeof this.form.controls): boolean {
    const field = this.form.controls[control];
    return field.invalid && field.touched;
  }
}
