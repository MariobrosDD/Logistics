import { Component } from '@angular/core';
import { version } from '../../../../package.json';
import { LogoComponent } from './logo.component';

@Component({
  selector: 'ui-footer',
  imports: [LogoComponent],
  host: { role: 'contentinfo' },
  template: `
    <ui-logo />
    <span>v{{ version }}</span>
    <span>Powered by MadeJade</span>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 8px;
      color: #5c5c5c;
      font-size: 11px;
      line-height: 1;
    }
    ui-logo {
      height: 12px;
      color: #000;
    }
  `,
})
export class FooterComponent {
  protected readonly version = version;
}
