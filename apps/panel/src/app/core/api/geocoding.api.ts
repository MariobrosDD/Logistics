import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { GeoPoint } from '@logistics/shared';
import { catchError, map, Observable, of } from 'rxjs';

const PHOTON_URL = 'https://photon.komoot.io';

export interface AddressSuggestion {
  id: string;
  title: string;
  subtitle: string;
  address: string;
  location: GeoPoint;
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_type?: string;
    osm_id?: number;
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    district?: string;
    locality?: string;
    city?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

interface PhotonResponse {
  features: PhotonFeature[];
}

const toSuggestion = (feature: PhotonFeature): AddressSuggestion => {
  const p = feature.properties;
  const street = [p.street, p.housenumber].filter(Boolean).join(' ');
  const title = p.name ?? (street || p.city || p.state || p.country || '');
  const place = p.district ?? p.locality ?? p.city ?? p.county;
  const subtitle = [
    p.name && street ? street : null,
    place !== title ? place : null,
    p.city !== place && p.city !== title ? p.city : null,
    p.state,
    p.country,
  ]
    .filter(Boolean)
    .join(', ');
  const address = [title, p.name && street ? street : null, place]
    .filter((part, index, parts) => part && parts.indexOf(part) === index)
    .join(', ');
  const [lng, lat] = feature.geometry.coordinates;
  return {
    id: `${p.osm_type ?? ''}${p.osm_id ?? `${lat},${lng}`}`,
    title,
    subtitle,
    address,
    location: { lat, lng },
  };
};

@Injectable({ providedIn: 'root' })
export class GeocodingApi {
  private readonly http = inject(HttpClient);

  search(
    query: string,
    near: GeoPoint | null,
  ): Observable<AddressSuggestion[]> {
    let params = new HttpParams()
      .set('q', query)
      .set('limit', 6)
      .set('lang', 'en');
    if (near) {
      params = params.set('lat', near.lat).set('lon', near.lng);
    }
    return this.http.get<PhotonResponse>(`${PHOTON_URL}/api/`, { params }).pipe(
      map((response) => this.unique(response.features.map(toSuggestion))),
      catchError(() => of([])),
    );
  }

  reverse(point: GeoPoint): Observable<AddressSuggestion | null> {
    const params = new HttpParams()
      .set('lat', point.lat)
      .set('lon', point.lng)
      .set('lang', 'en')
      .set('limit', 1);
    return this.http
      .get<PhotonResponse>(`${PHOTON_URL}/reverse`, { params })
      .pipe(
        map((response) =>
          response.features[0] ? toSuggestion(response.features[0]) : null,
        ),
        catchError(() => of(null)),
      );
  }

  private unique(items: AddressSuggestion[]): AddressSuggestion[] {
    const seen = new Set<string>();
    return items.filter((item) => {
      const key = `${item.title}|${item.subtitle}`;
      if (!item.title || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }
}
