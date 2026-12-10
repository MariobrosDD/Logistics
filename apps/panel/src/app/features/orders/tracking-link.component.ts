import { Component, computed, inject, input, signal } from '@angular/core';
import { TRACKING_URL } from '../../core/tracking-url';

@Component({
  selector: 'panel-tracking-link',
  template: `
    <div class="buttons">
      <button type="button" class="btn" (click)="copy()">
        Copy tracking link
      </button>
      <a class="btn ghost" [href]="link()" target="_blank" rel="noopener">
        Open
      </a>
    </div>
    <p role="status">
      @switch (result()) {
        @case ('copied') {
          Link copied. Send it to the recipient.
        }
        @case ('failed') {
          The browser blocked the copy. Select the link and copy it:
          <span class="link">{{ link() }}</span>
        }
      }
    </p>
  `,
  styles: `
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    p {
      margin: 0.6rem 0 0;
    }
    p:empty {
      margin: 0;
    }
    .link {
      display: block;
      overflow-wrap: anywhere;
      user-select: all;
      font-weight: 600;
    }
  `,
})
export class TrackingLinkComponent {
  readonly token = input.required<string>();

  private readonly base = inject(TRACKING_URL);

  protected readonly link = computed(() => `${this.base}/${this.token()}`);
  protected readonly result = signal<'copied' | 'failed' | null>(null);

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.link());
      this.result.set('copied');
    } catch {
      this.result.set('failed');
    }
  }
}
