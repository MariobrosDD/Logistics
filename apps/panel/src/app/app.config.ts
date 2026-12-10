import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { authInterceptor, SESSION_CONFIG } from '@logistics/session';
import { UserRole } from '@logistics/shared';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    {
      provide: SESSION_CONFIG,
      useValue: {
        storageKey: 'logistics.panel.session',
        roles: [UserRole.Admin, UserRole.Operator],
        wrongRoleMessage:
          'This is a driver account: log in from the driver app.',
      },
    },
    provideRouter(appRoutes, withComponentInputBinding()),
  ],
};
