import { Component, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { apiErrorMessage, AuthService } from '@logistics/session';

@Component({
  selector: 'driver-login-page',
  imports: [ReactiveFormsModule],
  template: `
    <main>
      <p class="name">Logistics</p>
      <h1>Driver sign in</h1>
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label for="email">Email</label>
        <input
          id="email"
          type="email"
          formControlName="email"
          autocomplete="username"
          autocapitalize="off"
          spellcheck="false"
        />
        <label for="password">Password</label>
        <input
          id="password"
          type="password"
          formControlName="password"
          autocomplete="current-password"
        />
        @if (error()) {
          <p class="alert" role="alert">{{ error() }}</p>
        }
        <button type="submit" class="button primary" [disabled]="loading()">
          {{ loading() ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
    </main>
  `,
  styles: `
    :host {
      flex: 1;
      display: block;
    }
    main {
      max-width: 420px;
      margin: 0 auto;
      padding: clamp(32px, 12vh, 120px) 18px 32px;
    }
    .name {
      margin-bottom: 4px;
      color: var(--ink-soft);
    }
    form {
      display: flex;
      flex-direction: column;
      margin-top: 22px;
    }
    label {
      margin-bottom: 6px;
      font-weight: 600;
    }
    input {
      height: 54px;
      margin-bottom: 18px;
      padding: 0 14px;
      border: 1px solid #8b97a3;
      border-radius: 8px;
      background: #fff;
      color: var(--ink);
      font: inherit;
    }
    .alert {
      margin-bottom: 18px;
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

  protected submit(): void {
    if (this.loading()) {
      return;
    }
    if (this.form.invalid) {
      this.error.set('Enter your email and your password.');
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigate(['/orders']),
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
