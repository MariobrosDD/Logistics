import { toSlug } from './slug';

describe('toSlug', () => {
  it('normalizes accents, spaces and symbols', () => {
    expect(toSlug('Envíos Rápidos & Cía.')).toMatch(
      /^envios-rapidos-cia-[0-9a-f]{6}$/,
    );
  });

  it('generates different slugs for the same name', () => {
    expect(toSlug('Acme Logistics')).not.toBe(toSlug('Acme Logistics'));
  });
});
