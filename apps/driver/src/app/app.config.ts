import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { authInterceptor, SESSION_CONFIG } from '@logistics/session';
import { UserRole } from '@logistics/shared';
import { appRoutes } from './app.routes';
import { LocationService } from './core/location.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    {
      provide: SESSION_CONFIG,
      useValue: {
        storageKey: 'logistics.driver.session',
        roles: [UserRole.Driver],
        wrongRoleMessage:
          'This is not a driver account: sign in from the operations panel.',
      },
    },
    provideAppInitializer(() => {
      inject(LocationService);
    }),
    provideRouter(appRoutes, withComponentInputBinding()),
  ],
};
