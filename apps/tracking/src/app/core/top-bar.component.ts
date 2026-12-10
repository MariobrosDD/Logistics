import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'tracking-top-bar',
  imports: [RouterLink],
  template: `
    <header>
      <a class="name" routerLink="/">Logistics</a>
      @if (back()) {
        <a class="back" routerLink="/">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M10 3 5 8l5 5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          Track another order
        </a>
      }
    </header>
  `,
  styles: `
    :host {
      display: block;
      border-bottom: 1px solid var(--line);
      background: #fff;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      max-width: 1440px;
      height: var(--bar);
      margin: 0 auto;
      padding: 0 var(--gutter);
    }
    a {
      color: var(--ink);
      text-decoration: none;
    }
    .name {
      font-size: 1.1875rem;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .back {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 44px;
      color: var(--accent);
      font-weight: 600;
    }
    .back:hover {
      color: var(--accent-dark);
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    svg {
      width: 16px;
      height: 16px;
    }
  `,
})
export class TopBarComponent {
  readonly back = input(false);
}
