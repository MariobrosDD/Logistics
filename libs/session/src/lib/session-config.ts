import { InjectionToken } from '@angular/core';
import { UserRole } from '@logistics/shared';

export interface SessionConfig {
  storageKey: string;
  roles: UserRole[];
  wrongRoleMessage: string;
}

export const SESSION_CONFIG = new InjectionToken<SessionConfig>(
  'SESSION_CONFIG',
);
