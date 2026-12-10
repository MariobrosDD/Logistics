import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from '@logistics/ui';

@Component({
  imports: [FooterComponent, RouterOutlet],
  selector: 'driver-root',
  template: `
    <router-outlet />
    <ui-footer />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }
    ui-footer {
      flex: none;
      height: 28px;
      padding: 0 18px;
      border-top: 1px solid var(--line);
    }
  `,
})
export class App {}
