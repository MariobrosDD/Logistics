import { Component, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { FooterComponent } from '@logistics/ui';
import { apiErrorMessage } from '../../core/api/api-error';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'panel-login-page',
  imports: [FooterComponent, ReactiveFormsModule],
  template: `
    <div class="page">
      <header>LOGISTICS</header>

      <main>
        <h1>Sign in</h1>
        <p class="lead">Operations panel</p>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="field">
            <input
              id="email"
              type="email"
              formControlName="email"
              autocomplete="username"
              placeholder=" "
              spellcheck="false"
            />
            <label for="email">Email</label>
          </div>

          <div class="field">
            <input
              id="password"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              autocomplete="current-password"
              placeholder=" "
            />
            <label for="password">Password</label>
            <button
              type="button"
              class="toggle"
              (click)="showPassword.set(!showPassword())"
              [attr.aria-pressed]="showPassword()"
            >
              {{ showPassword() ? 'Hide' : 'Show' }}
            </button>
          </div>

          <p class="error" role="alert">
            @if (error()) {
              <span class="mark">!</span>{{ error() }}
            }
          </p>

          <button
            type="submit"
            class="submit"
            [disabled]="form.invalid || loading()"
          >
            {{ loading() ? 'Signing in…' : 'Continue' }}
          </button>
        </form>
      </main>

      <footer>
        <ui-footer role="presentation" />
        <span>Access is managed by your organization</span>
      </footer>
    </div>
  `,
  styles: `
    :host {
      --black: #000;
      --ink: #111;
      --grey: #6b6b6b;
      --line: #d4d4d4;
      display: block;
      background: #fff;
      color: var(--ink);
      font-family:
        Inter,
        'Segoe UI',
        system-ui,
        -apple-system,
        'Helvetica Neue',
        sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .page {
      min-height: 100vh;
      display: grid;
      grid-template-rows: auto 1fr auto;
      padding: 0 32px;
    }
    header {
      height: 64px;
      display: flex;
      align-items: center;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.24em;
      color: var(--black);
    }
    main {
      width: 100%;
      max-width: 360px;
      justify-self: center;
      align-self: center;
      padding: 48px 0 96px;
    }
    h1 {
      margin: 0;
      font-size: 44px;
      line-height: 1;
      font-weight: 700;
      letter-spacing: -0.035em;
      color: var(--black);
    }
    .lead {
      margin: 14px 0 40px;
      font-size: 15px;
      color: var(--grey);
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .field {
      position: relative;
      input {
        width: 100%;
        height: 56px;
        box-sizing: border-box;
        padding: 22px 16px 6px;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: #fff;
        color: var(--black);
        font: inherit;
        font-size: 16px;
        outline: none;
        transition:
          border-color 0.15s,
          box-shadow 0.15s;
      }
      input:hover {
        border-color: #a3a3a3;
      }
      input:focus {
        border-color: var(--black);
        box-shadow: inset 0 0 0 1px var(--black);
      }
      label {
        position: absolute;
        left: 17px;
        top: 50%;
        transform: translateY(-50%);
        transform-origin: left center;
        font-size: 16px;
        color: var(--grey);
        pointer-events: none;
        transition:
          transform 0.15s ease,
          color 0.15s;
      }
      input:focus + label,
      input:not(:placeholder-shown) + label {
        transform: translateY(-118%) scale(0.75);
        color: var(--black);
      }
    }
    .field:has(.toggle) input {
      padding-right: 72px;
    }
    .toggle {
      position: absolute;
      top: 50%;
      right: 8px;
      transform: translateY(-50%);
      height: 36px;
      padding: 0 12px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--black);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 3px;
      cursor: pointer;
    }
    .toggle:hover {
      background: #f2f2f2;
    }
    .error {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 20px;
      margin: 4px 0 0;
      font-size: 14px;
      font-weight: 500;
      color: var(--black);
    }
    .mark {
      display: inline-grid;
      place-items: center;
      width: 18px;
      height: 18px;
      flex: none;
      border-radius: 50%;
      background: var(--black);
      color: #fff;
      font-size: 12px;
      font-weight: 700;
    }
    .submit {
      height: 52px;
      margin-top: 4px;
      border: 0;
      border-radius: 10px;
      background: var(--black);
      color: #fff;
      font: inherit;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s;
    }
    .submit:hover:not(:disabled) {
      background: #262626;
    }
    .submit:disabled {
      background: #e5e5e5;
      color: #8a8a8a;
      cursor: default;
    }
    .toggle:focus-visible,
    .submit:focus-visible {
      outline: 2px solid var(--black);
      outline-offset: 2px;
    }
    footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 10px 0;
      border-top: 1px solid var(--black);
      font-size: 11px;
      color: var(--grey);
    }
    @media (max-width: 600px) {
      .page {
        padding: 0 24px;
      }
      h1 {
        font-size: 36px;
      }
      footer {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
      }
    }
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly showPassword = signal(false);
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
      next: () => void this.router.navigate(['/orders']),
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
