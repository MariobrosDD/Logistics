import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthResponse, UserProfile, UserRole } from '@logistica/shared';
import { map, Observable, tap } from 'rxjs';
import { isTokenExpired } from './jwt';

const STORAGE_KEY = 'logistica.panel.session';

export const PANEL_ROLES: UserRole[] = [UserRole.Admin, UserRole.Operator];

export class DriverAccountError extends Error {
  constructor() {
    super(
      'Esta cuenta es de repartidor: ingresa desde la app de repartidores.',
    );
  }
}

const readStoredSession = (): AuthResponse | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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
  private readonly session = signal<AuthResponse | null>(readStoredSession());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.accessToken ?? null);
  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly isAdmin = computed(() => this.user()?.role === UserRole.Admin);

  login(email: string, password: string): Observable<UserProfile> {
    return this.http
      .post<AuthResponse>('/api/auth/login', { email, password })
      .pipe(
        tap((response) => {
          if (!PANEL_ROLES.includes(response.user.role)) {
            throw new DriverAccountError();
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
}
