import { GeoPoint } from '@logistics/shared';
import { Point } from 'typeorm';

export const toPoint = ({ lat, lng }: GeoPoint): Point => ({
  type: 'Point',
  coordinates: [lng, lat],
});

export const fromPoint = (point: Point | null): GeoPoint | null =>
  point ? { lat: point.coordinates[1], lng: point.coordinates[0] } : null;
