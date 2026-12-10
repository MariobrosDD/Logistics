import { DOCUMENT, inject, InjectionToken } from '@angular/core';

export const TRACKING_URL = new InjectionToken<string>('TRACKING_URL', {
  providedIn: 'root',
  factory: () =>
    (
      inject(DOCUMENT)
        .querySelector('meta[name="tracking-url"]')
        ?.getAttribute('content') ?? ''
    ).replace(/\/+$/, ''),
});
