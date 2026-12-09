import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { GeoPoint } from '@logistics/shared';
import { apiErrorMessage } from '../../core/api/api-error';
import { AddressSuggestion, GeocodingApi } from '../../core/api/geocoding.api';
import { OrdersApi } from '../../core/api/orders.api';
import { AddressFieldComponent } from '../../shared/address-field/address-field.component';
import {
  MapComponent,
  MapLine,
  MapMarker,
} from '../../shared/map/map.component';

type Target = 'pickup' | 'dropoff';

const LAST_PICKUP_KEY = 'logistics.panel.lastPickup';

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

const PICKUP_COLOR = '#000000';
const DROPOFF_COLOR = '#ffffff';

@Component({
  selector: 'panel-order-create-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MapComponent,
    AddressFieldComponent,
  ],
  templateUrl: './order-create.page.html',
  styleUrl: './order-create.page.scss',
})
export class OrderCreatePage {
  private readonly api = inject(OrdersApi);
  private readonly router = inject(Router);
  private readonly geocoding = inject(GeocodingApi);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly lastPickup = readLastPickup();

  protected readonly target = signal<Target>(
    this.lastPickup ? 'dropoff' : 'pickup',
  );
  protected readonly pickup = signal<GeoPoint | null>(
    this.lastPickup?.location ?? null,
  );
  protected readonly dropoff = signal<GeoPoint | null>(null);
  protected readonly focus = signal<GeoPoint | null>(null);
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
        label: 'Pickup',
      });
    }
    if (dropoff) {
      markers.push({
        id: 'dropoff',
        position: dropoff,
        color: DROPOFF_COLOR,
        label: 'Drop-off',
      });
    }
    return markers;
  });

  protected readonly lines = computed<MapLine[]>(() => {
    const pickup = this.pickup();
    const dropoff = this.dropoff();
    return pickup && dropoff
      ? [{ from: pickup, to: dropoff, color: PICKUP_COLOR }]
      : [];
  });

  protected readonly canSubmit = computed(
    () => !!this.pickup() && !!this.dropoff() && !this.saving(),
  );

  protected placePoint(point: GeoPoint): void {
    const target = this.target();
    this.setPoint(target, point);
    this.geocoding.reverse(point).subscribe((place) => {
      const current = target === 'pickup' ? this.pickup() : this.dropoff();
      if (place && current === point) {
        this.addressControl(target).setValue(place.address);
      }
    });
  }

  protected pickAddress(target: Target, place: AddressSuggestion): void {
    this.setPoint(target, place.location);
    this.focus.set(place.location);
  }

  private setPoint(target: Target, point: GeoPoint): void {
    if (target === 'pickup') {
      this.pickup.set(point);
      if (!this.dropoff()) {
        this.target.set('dropoff');
      }
    } else {
      this.dropoff.set(point);
    }
  }

  private addressControl(target: Target) {
    return target === 'pickup'
      ? this.form.controls.pickupAddress
      : this.form.controls.dropoffAddress;
  }

  protected submit(): void {
    const pickup = this.pickup();
    const dropoff = this.dropoff();
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.host.nativeElement
        .querySelector<HTMLElement>('input.ng-invalid, textarea.ng-invalid')
        ?.focus();
      return;
    }
    if (!pickup || !dropoff || this.saving()) {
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
          void this.router.navigate(['/orders', order.id]);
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
