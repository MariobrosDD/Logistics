import { Route } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guards';
import { ShellComponent } from './layout/shell.component';

export const appRoutes: Route[] = [
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Log in · Logistics',
    loadComponent: () =>
      import('./features/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'orders' },
      {
        path: 'orders',
        title: 'Orders · Logistics',
        loadComponent: () =>
          import('./features/orders/orders.page').then((m) => m.OrdersPage),
      },
      {
        path: 'orders/new',
        title: 'New order · Logistics',
        loadComponent: () =>
          import('./features/orders/order-create.page').then(
            (m) => m.OrderCreatePage,
          ),
      },
      {
        path: 'orders/:id',
        title: 'Order · Logistics',
        loadComponent: () =>
          import('./features/orders/order-detail.page').then(
            (m) => m.OrderDetailPage,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
