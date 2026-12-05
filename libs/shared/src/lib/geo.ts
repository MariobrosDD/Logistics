export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface DriverLocationUpdate extends GeoPoint {
  driverId: string;
  speedKmh?: number;
  heading?: number;
  recordedAt: string;
}
