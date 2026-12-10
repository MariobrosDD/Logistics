import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from '@logistics/ui';

@Component({
  imports: [FooterComponent, RouterOutlet],
  selector: 'tracking-root',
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
      width: 100%;
      height: var(--foot);
      padding: 0 max(var(--gutter), (100% - 1440px) / 2 + var(--gutter));
      border-top: 1px solid var(--line);
      background: #fff;
    }
  `,
})
export class App {}
