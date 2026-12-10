import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { readToken } from '../core/journey';
import { TopBarComponent } from '../core/top-bar.component';

@Component({
  selector: 'tracking-lookup-page',
  imports: [TopBarComponent],
  template: `
    <tracking-top-bar />
    <main>
      <form class="box" (submit)="open($event, field.value)" novalidate>
        <h1>Track your order</h1>
        <p>
          Use the link in the message you got from the sender. You'll see where
          your order is and who is bringing it.
        </p>
        <label for="link">Tracking link</label>
        <div class="row">
          <input
            #field
            id="link"
            type="text"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            [attr.aria-invalid]="invalid()"
            aria-describedby="link-error"
            (input)="invalid.set(false)"
          />
          <button class="button" type="submit">Track order</button>
        </div>
        <p id="link-error" class="error" role="alert">
          @if (invalid()) {
            That doesn't look like a tracking link. Copy it again from the
            message you received.
          }
        </p>
      </form>
    </main>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }
    main {
      flex: 1;
      padding: 0 var(--gutter) 40px;
      background: var(--ground);
    }
    p {
      margin-top: 10px;
      color: var(--ink-soft);
    }
    label {
      display: block;
      margin: 26px 0 6px;
      font-weight: 600;
    }
    .row {
      display: flex;
      gap: 10px;
    }
    input {
      flex: 1;
      min-width: 0;
      height: 46px;
      padding: 0 14px;
      border: 1px solid #8b97a3;
      border-radius: 6px;
      background: #fff;
      color: var(--ink);
      font: inherit;
      font-size: 1rem;
    }
    input[aria-invalid='true'] {
      border-color: var(--danger);
    }
    .error {
      color: var(--danger);
    }
    .error:empty {
      margin: 0;
    }
    @media (max-width: 520px) {
      .row {
        flex-direction: column;
      }
      input {
        flex: none;
      }
    }
  `,
})
export class LookupPage {
  private readonly router = inject(Router);
  protected readonly invalid = signal(false);

  protected open(event: Event, text: string): void {
    event.preventDefault();
    const token = readToken(text);
    this.invalid.set(!token);
    if (token) {
      void this.router.navigate(['/', token]);
    }
  }
}
