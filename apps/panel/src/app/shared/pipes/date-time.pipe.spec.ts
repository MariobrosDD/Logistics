import { TimeAgoPipe } from './date-time.pipe';

describe('TimeAgoPipe', () => {
  const pipe = new TimeAgoPipe();
  const now = new Date('2026-12-09T12:00:00Z').getTime();

  it('muestra minutos, horas y días en español', () => {
    expect(pipe.transform('2026-12-09T11:55:00Z', now)).toBe('hace 5 minutos');
    expect(pipe.transform('2026-12-09T09:00:00Z', now)).toBe('hace 3 horas');
    expect(pipe.transform('2026-12-07T12:00:00Z', now)).toBe('anteayer');
  });

  it('muestra un guion sin fecha', () => {
    expect(pipe.transform(null)).toBe('—');
  });
});
