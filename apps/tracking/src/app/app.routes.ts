import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Track your order',
    loadComponent: () =>
      import('./lookup/lookup.page').then((m) => m.LookupPage),
  },
  {
    path: ':token',
    title: 'Track your order',
    loadComponent: () => import('./track/track.page').then((m) => m.TrackPage),
  },
  { path: '**', redirectTo: '' },
];
