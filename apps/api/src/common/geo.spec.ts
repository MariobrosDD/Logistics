import { fromPoint, toPoint } from './geo';

describe('geo', () => {
  it('uses the GeoJSON longitude, latitude order', () => {
    expect(toPoint({ lat: -34.6, lng: -58.38 }).coordinates).toEqual([
      -58.38, -34.6,
    ]);
  });

  it('round-trips without losing data', () => {
    const point = { lat: -34.6037, lng: -58.3816 };
    expect(fromPoint(toPoint(point))).toEqual(point);
  });
});
