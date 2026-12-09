import { toSlug } from './slug';

describe('toSlug', () => {
  it('normaliza acentos, espacios y símbolos', () => {
    expect(toSlug('Envíos Rápidos & Cía.')).toMatch(
      /^envios-rapidos-cia-[0-9a-f]{6}$/,
    );
  });

  it('genera slugs distintos para el mismo nombre', () => {
    expect(toSlug('Logística')).not.toBe(toSlug('Logística'));
  });
});
