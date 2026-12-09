import { fromPoint, toPoint } from './geo';

describe('geo', () => {
  it('usa el orden GeoJSON longitud, latitud', () => {
    expect(toPoint({ lat: -34.6, lng: -58.38 }).coordinates).toEqual([
      -58.38, -34.6,
    ]);
  });

  it('convierte ida y vuelta sin perder datos', () => {
    const point = { lat: -34.6037, lng: -58.3816 };
    expect(fromPoint(toPoint(point))).toEqual(point);
  });
});
