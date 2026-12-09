import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { GeoPoint } from '@logistics/shared';
import * as L from 'leaflet';

export interface MapMarker {
  id: string;
  position: GeoPoint;
  color: string;
  label: string;
  kind?: 'point' | 'vehicle';
}

export interface MapLine {
  from: GeoPoint;
  to: GeoPoint;
  color: string;
}

const DEFAULT_CENTER: L.LatLngTuple = [-34.6037, -58.3816];
const DEFAULT_ZOOM = 12;

@Component({
  selector: 'panel-map',
  template: '<div #container class="map"></div>',
  styles: `
    :host {
      display: block;
      min-height: 280px;
    }
    .map {
      height: 100%;
      min-height: inherit;
      border-radius: var(--radius);
      cursor: var(--map-cursor, grab);
    }
  `,
})
export class MapComponent {
  readonly markers = input<MapMarker[]>([]);
  readonly lines = input<MapLine[]>([]);
  readonly selectedId = input<string | null>(null);
  readonly autoFit = input(true);
  readonly focus = input<GeoPoint | null>(null);
  readonly markerClick = output<string>();
  readonly mapClick = output<GeoPoint>();

  private readonly container =
    viewChild.required<ElementRef<HTMLElement>>('container');
  private map: L.Map | null = null;
  private readonly layer = L.featureGroup();
  private fittedKey = '';
  private resize?: ResizeObserver;

  constructor() {
    afterNextRender(() => {
      this.map = L.map(this.container().nativeElement, {
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
      });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap',
      }).addTo(this.map);
      this.layer.addTo(this.map);
      this.resize = new ResizeObserver(() => this.map?.invalidateSize());
      this.resize.observe(this.container().nativeElement);
      this.map.on('click', (event: L.LeafletMouseEvent) =>
        this.mapClick.emit({ lat: event.latlng.lat, lng: event.latlng.lng }),
      );
      this.render();
    });

    effect(() => {
      const focus = this.focus();
      if (this.map && focus) {
        this.map.setView(
          [focus.lat, focus.lng],
          Math.max(this.map.getZoom(), 15),
        );
      }
    });

    effect(() => {
      this.markers();
      this.lines();
      this.selectedId();
      this.render();
    });

    inject(DestroyRef).onDestroy(() => {
      this.resize?.disconnect();
      this.map?.remove();
    });
  }

  private render(): void {
    if (!this.map) {
      return;
    }
    this.layer.clearLayers();
    for (const line of this.lines()) {
      L.polyline(
        [
          [line.from.lat, line.from.lng],
          [line.to.lat, line.to.lng],
        ],
        { color: line.color, weight: 2, dashArray: '4 6', opacity: 1 },
      ).addTo(this.layer);
    }
    for (const marker of this.markers()) {
      const selected = marker.id === this.selectedId();
      const vehicle = marker.kind === 'vehicle';
      L.circleMarker([marker.position.lat, marker.position.lng], {
        radius: selected ? 11 : vehicle ? 8 : 7,
        color: '#000000',
        weight: vehicle ? 3.5 : 1.5,
        fillColor: marker.color,
        fillOpacity: 0.95,
      })
        .bindTooltip(marker.label)
        .on('click', () => this.markerClick.emit(marker.id))
        .addTo(this.layer);
    }
    const key = this.markers()
      .map((marker) => marker.id)
      .join('|');
    if (this.autoFit() && key && key !== this.fittedKey) {
      this.map.fitBounds(this.layer.getBounds(), {
        padding: [32, 32],
        maxZoom: 15,
      });
      this.fittedKey = key;
    }
  }
}
