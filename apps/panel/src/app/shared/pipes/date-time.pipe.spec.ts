import { TimeAgoPipe } from './date-time.pipe';

describe('TimeAgoPipe', () => {
  const pipe = new TimeAgoPipe();
  const now = new Date('2026-12-09T12:00:00Z').getTime();

  it('shows minutes, hours and days in English', () => {
    expect(pipe.transform('2026-12-09T11:55:00Z', now)).toBe('5 minutes ago');
    expect(pipe.transform('2026-12-09T09:00:00Z', now)).toBe('3 hours ago');
    expect(pipe.transform('2026-12-07T12:00:00Z', now)).toBe('2 days ago');
  });

  it('shows a dash without a date', () => {
    expect(pipe.transform(null)).toBe('—');
  });
});
