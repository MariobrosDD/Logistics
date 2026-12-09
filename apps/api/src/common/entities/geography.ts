import { ColumnOptions } from 'typeorm';

export const pointColumn = (
  name: string,
  options: Pick<ColumnOptions, 'nullable'> = {},
): ColumnOptions => ({
  name,
  type: 'geography',
  spatialFeatureType: 'Point',
  srid: 4326,
  ...options,
});
