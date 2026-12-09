import { Component, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { apiErrorMessage } from '../../core/api/api-error';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'panel-login-page',
  imports: [ReactiveFormsModule],
  template: `
    <section class="login">
      <form class="card" [formGroup]="form" (ngSubmit)="submit()">
        <div class="heading">
          <span class="mark">L</span>
          <h1>Ingresar al panel</h1>
          <p>Gestiona pedidos y repartidores de tu organización.</p>
        </div>

        <label class="field">
          <span>Email</span>
          <input type="email" formControlName="email" autocomplete="username" />
        </label>

        <label class="field">
          <span>Contraseña</span>
          <input
            type="password"
            formControlName="password"
            autocomplete="current-password"
          />
        </label>

        @if (error()) {
          <p class="alert" role="alert">{{ error() }}</p>
        }

        <button
          type="submit"
          class="btn primary block"
          [disabled]="form.invalid || loading()"
        >
          {{ loading() ? 'Ingresando…' : 'Ingresar' }}
        </button>
      </form>
    </section>
  `,
  styles: `
    .login {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 1.5rem;
      background: linear-gradient(160deg, #eef2ff 0%, #f8fafc 60%);
    }
    .card {
      width: min(400px, 100%);
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 2rem;
    }
    .heading {
      text-align: center;
      margin-bottom: 0.5rem;
      h1 {
        margin: 0.75rem 0 0.25rem;
        font-size: 1.4rem;
      }
      p {
        margin: 0;
        color: var(--muted);
      }
    }
    .mark {
      display: inline-grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--primary);
      color: #fff;
      font-weight: 700;
      font-size: 1.3rem;
    }
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigate(['/pedidos']),
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
