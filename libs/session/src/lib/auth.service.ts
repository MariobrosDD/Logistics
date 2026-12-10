import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthResponse, UserProfile } from '@logistics/shared';
import { map, Observable, tap } from 'rxjs';
import { isTokenExpired } from './jwt';
import { SESSION_CONFIG } from './session-config';

export class WrongRoleError extends Error {}

const readStoredSession = (storageKey: string): AuthResponse | null => {
  try {
    const raw = localStorage.getItem(storageKey);
    const session = raw ? (JSON.parse(raw) as AuthResponse) : null;
    return session && !isTokenExpired(session.accessToken) ? session : null;
  } catch {
    return null;
  }
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly config = inject(SESSION_CONFIG);
  private readonly session = signal<AuthResponse | null>(
    readStoredSession(this.config.storageKey),
  );

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.accessToken ?? null);
  readonly isAuthenticated = computed(() => this.session() !== null);

  login(email: string, password: string): Observable<UserProfile> {
    return this.http
      .post<AuthResponse>('/api/auth/login', { email, password })
      .pipe(
        tap((response) => {
          if (!this.config.roles.includes(response.user.role)) {
            throw new WrongRoleError(this.config.wrongRoleMessage);
          }
          this.store(response);
        }),
        map((response) => response.user),
      );
  }

  logout(): void {
    this.store(null);
    void this.router.navigate(['/login']);
  }

  private store(session: AuthResponse | null): void {
    this.session.set(session);
    if (session) {
      localStorage.setItem(this.config.storageKey, JSON.stringify(session));
    } else {
      localStorage.removeItem(this.config.storageKey);
    }
  }
}
