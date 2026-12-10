import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { AuthService } from '@logistics/session';
import { GeoPoint } from '@logistics/shared';
import { DeliveriesApi } from './deliveries.api';

const STORAGE_KEY = 'logistics.driver.share-location';
const SEND_EVERY_MS = 10_000;

export type LocationState =
  | 'off'
  | 'searching'
  | 'sharing'
  | 'blocked'
  | 'no-signal'
  | 'not-sent';

@Injectable({ providedIn: 'root' })
export class LocationService {
  private readonly api = inject(DeliveriesApi);
  private readonly auth = inject(AuthService);

  private readonly wanted = signal(localStorage.getItem(STORAGE_KEY) === 'yes');
  private readonly current = signal<LocationState>('off');
  private readonly position = signal<GeoPoint | null>(null);
  private watchId: number | null = null;
  private lastSent = 0;
  private sending = false;

  readonly state = this.current.asReadonly();
  readonly point = this.position.asReadonly();
  readonly on = computed(() => this.wanted() && this.auth.isAuthenticated());

  constructor() {
    effect(() => {
      const on = this.on();
      const signedIn = this.auth.isAuthenticated();
      untracked(() => {
        if (on) {
          this.start();
        } else {
          this.stop();
        }
        if (!signedIn) {
          this.share(false);
        }
      });
    });
  }

  share(on: boolean): void {
    this.wanted.set(on);
    if (on) {
      localStorage.setItem(STORAGE_KEY, 'yes');
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  private start(): void {
    if (this.watchId !== null) {
      return;
    }
    if (!navigator.geolocation) {
      this.current.set('blocked');
      return;
    }
    this.current.set('searching');
    this.watchId = navigator.geolocation.watchPosition(
      ({ coords }) =>
        this.moved({ lat: coords.latitude, lng: coords.longitude }),
      (error) =>
        this.current.set(
          error.code === error.PERMISSION_DENIED ? 'blocked' : 'no-signal',
        ),
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 20_000 },
    );
  }

  private stop(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
    }
    this.watchId = null;
    this.lastSent = 0;
    this.position.set(null);
    this.current.set('off');
  }

  private moved(point: GeoPoint): void {
    this.position.set(point);
    if (this.sending || Date.now() - this.lastSent < SEND_EVERY_MS) {
      return;
    }
    this.sending = true;
    this.lastSent = Date.now();
    this.api.reportLocation(point).subscribe({
      next: () => this.sent('sharing'),
      error: () => this.sent('not-sent'),
    });
  }

  private sent(state: LocationState): void {
    this.sending = false;
    if (this.watchId !== null) {
      this.current.set(state);
    }
  }
}
