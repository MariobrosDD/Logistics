import { Route } from '@angular/router';
import { authGuard, guestGuard } from '@logistics/session';

export const appRoutes: Route[] = [
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Sign in · Driver',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    title: 'Deliveries · Driver',
    loadComponent: () =>
      import('./deliveries/deliveries.page').then((m) => m.DeliveriesPage),
  },
  {
    path: 'orders/:id',
    canActivate: [authGuard],
    title: 'Delivery · Driver',
    loadComponent: () =>
      import('./deliveries/delivery.page').then((m) => m.DeliveryPage),
  },
  { path: '**', redirectTo: 'orders' },
];
