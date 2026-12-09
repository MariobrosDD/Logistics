import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { ROLE_LABELS } from '../core/order-status';

@Component({
  selector: 'panel-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/pedidos">
        <span class="brand-mark">L</span>
        <span>Logística</span>
      </a>
      <nav>
        <a routerLink="/pedidos" routerLinkActive="active">Pedidos</a>
      </nav>
      @if (auth.user(); as user) {
        <div class="account">
          <div class="who">
            <strong>{{ user.fullName }}</strong>
            <span>{{ role() }} · {{ user.organization.name }}</span>
          </div>
          <button type="button" class="btn ghost" (click)="auth.logout()">
            Salir
          </button>
        </div>
      }
    </header>
    <main class="content">
      <router-outlet />
    </main>
  `,
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  protected readonly auth = inject(AuthService);
  protected readonly role = computed(() => {
    const user = this.auth.user();
    return user ? ROLE_LABELS[user.role] : '';
  });
}
