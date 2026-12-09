import { Route } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guards';
import { ShellComponent } from './layout/shell.component';

export const appRoutes: Route[] = [
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Ingresar · Logística',
    loadComponent: () =>
      import('./features/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'pedidos' },
      {
        path: 'pedidos',
        title: 'Pedidos · Logística',
        loadComponent: () =>
          import('./features/orders/orders.page').then((m) => m.OrdersPage),
      },
      {
        path: 'pedidos/nuevo',
        title: 'Nuevo pedido · Logística',
        loadComponent: () =>
          import('./features/orders/order-create.page').then(
            (m) => m.OrderCreatePage,
          ),
      },
      {
        path: 'pedidos/:id',
        title: 'Pedido · Logística',
        loadComponent: () =>
          import('./features/orders/order-detail.page').then(
            (m) => m.OrderDetailPage,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
