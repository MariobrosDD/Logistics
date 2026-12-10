import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { GeoPoint, VehicleType } from '@logistics/shared';
import * as L from 'leaflet';

const HOME =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/></svg>';
const VAN =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 6h12v10H2zM15 9h4l3 4v3h-7z"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="18" cy="17.5" r="2.5"/></svg>';

const TWO_WHEELS =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="16" r="3.6"/><circle cx="19" cy="16" r="3.6"/><path d="M5 16l4-6h6l4 6M9 10l4 6M13 6h2.5l1 4"/></svg>';

const CAR =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M2 11l3-1 3-4h8l3 4 3 1v5H2zM9 7.5 7.2 10H11V7.5zM13 7.5V10h3.8L15 7.5z"/><circle cx="7" cy="16.5" r="2.5"/><circle cx="17" cy="16.5" r="2.5"/></svg>';

const DRIVER_ICONS: Record<VehicleType, string> = {
  [VehicleType.Bicycle]: TWO_WHEELS,
  [VehicleType.Motorcycle]: TWO_WHEELS,
  [VehicleType.Car]: CAR,
  [VehicleType.Van]: VAN,
};

const icon = (className: string, html: string, size: number): L.DivIcon =>
  L.divIcon({
    className: `pin ${className}`,
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });

@Component({
  selector: 'tracking-map',
  template: '<div #container class="map"></div>',
  styles: `
    :host,
    .map {
      display: block;
      height: 100%;
    }
    .map {
      isolation: isolate;
    }
  `,
})
export class TrackMapComponent {
  readonly destination = input.required<GeoPoint>();
  readonly driver = input<GeoPoint | null>(null);
  readonly vehicle = input<VehicleType, VehicleType | undefined>(
    VehicleType.Van,
    { transform: (value) => value ?? VehicleType.Van },
  );

  private readonly container =
    viewChild.required<ElementRef<HTMLElement>>('container');
  private map?: L.Map;
  private resize?: ResizeObserver;
  private readonly layer = L.featureGroup();
  private fitted = '';
  private explored = false;

  constructor() {
    afterNextRender(() => {
      const element = this.container().nativeElement;
      this.map = L.map(element, { scrollWheelZoom: false });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap',
      }).addTo(this.map);
      this.layer.addTo(this.map);
      this.resize = new ResizeObserver(() => {
        this.map?.invalidateSize();
        if (!this.explored) {
          this.fit();
        }
      });
      const explore = () => (this.explored = true);
      element.addEventListener('pointerdown', explore);
      element.addEventListener('keydown', explore);
      this.resize.observe(element);
      this.render(this.destination(), this.driver());
    });

    effect(() => this.render(this.destination(), this.driver()));

    inject(DestroyRef).onDestroy(() => {
      this.resize?.disconnect();
      this.map?.remove();
    });
  }

  private render(destination: GeoPoint, driver: GeoPoint | null): void {
    if (!this.map) {
      return;
    }
    this.layer.clearLayers();
    L.marker([destination.lat, destination.lng], {
      icon: icon('pin-home', HOME, 38),
      alt: 'Delivery address',
      title: 'Delivery address',
    }).addTo(this.layer);
    if (driver) {
      L.marker([driver.lat, driver.lng], {
        icon: icon('pin-driver', DRIVER_ICONS[this.vehicle()], 44),
        alt: 'Driver',
        title: 'Driver',
        zIndexOffset: 100,
      }).addTo(this.layer);
    }
    const key = `${destination.lat},${destination.lng},${!!driver}`;
    if (key !== this.fitted) {
      this.fit();
      this.fitted = key;
    }
  }

  private fit(): void {
    this.map?.fitBounds(this.layer.getBounds(), {
      padding: [56, 56],
      maxZoom: 15,
      animate: false,
    });
  }
}
