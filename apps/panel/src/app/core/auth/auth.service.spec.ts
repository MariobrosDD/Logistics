import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthResponse, UserRole } from '@logistica/shared';
import { firstValueFrom } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { AuthService, DriverAccountError } from './auth.service';
import { HttpClient } from '@angular/common/http';

const futureToken = (): string => {
  const payload = btoa(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  );
  return `e30.${payload.replace(/=+$/, '')}.firma`;
};

const response = (role: UserRole): AuthResponse => ({
  accessToken: futureToken(),
  user: {
    id: 'u1',
    email: 'ana@demo.test',
    fullName: 'Ana',
    role,
    organization: { id: 'o1', name: 'Demo', slug: 'demo' },
  },
});

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('guarda la sesión al ingresar', async () => {
    const login = firstValueFrom(auth.login('ana@demo.test', 'clave'));
    http.expectOne('/api/auth/login').flush(response(UserRole.Admin));

    await expect(login).resolves.toMatchObject({ role: UserRole.Admin });
    expect(auth.isAuthenticated()).toBe(true);
    expect(localStorage.length).toBe(1);
  });

  it('rechaza cuentas de repartidor sin guardar sesión', async () => {
    const login = firstValueFrom(auth.login('rita@demo.test', 'clave'));
    http.expectOne('/api/auth/login').flush(response(UserRole.Driver));

    await expect(login).rejects.toBeInstanceOf(DriverAccountError);
    expect(auth.isAuthenticated()).toBe(false);
    expect(localStorage.length).toBe(0);
  });

  it('agrega el token a las peticiones de la API', async () => {
    const login = firstValueFrom(auth.login('ana@demo.test', 'clave'));
    http.expectOne('/api/auth/login').flush(response(UserRole.Operator));
    await login;

    TestBed.inject(HttpClient).get('/api/orders').subscribe();
    const request = http.expectOne('/api/orders');

    expect(request.request.headers.get('Authorization')).toBe(
      `Bearer ${auth.token()}`,
    );
    request.flush({});
  });

  it('cierra la sesión cuando la API responde 401', async () => {
    const navigate = vi
      .spyOn(TestBed.inject(Router), 'navigate')
      .mockResolvedValue(true);
    const login = firstValueFrom(auth.login('ana@demo.test', 'clave'));
    http.expectOne('/api/auth/login').flush(response(UserRole.Admin));
    await login;

    TestBed.inject(HttpClient)
      .get('/api/orders')
      .subscribe({ error: () => undefined });
    http
      .expectOne('/api/orders')
      .flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
