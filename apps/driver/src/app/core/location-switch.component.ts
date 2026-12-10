import { Component, computed, inject } from '@angular/core';
import { LocationService, LocationState } from './location.service';

const MESSAGES: Record<LocationState, string> = {
  off: "Off. Dispatch and your customers can't follow your route.",
  searching: 'Finding your position…',
  sharing: 'On. Dispatch and your customers can see where you are.',
  blocked: 'Location is blocked. Allow it in your browser settings.',
  'no-signal': "No GPS signal. We'll keep trying.",
  'not-sent': "We couldn't send your position. We'll keep trying.",
};

@Component({
  selector: 'driver-location-switch',
  template: `
    <button
      type="button"
      role="switch"
      [attr.aria-checked]="location.on()"
      aria-describedby="location-state"
      (click)="location.share(!location.on())"
    >
      <span>Share my location</span>
      <i [class.on]="location.on()"></i>
    </button>
    <p id="location-state" role="status" [class.problem]="problem()">
      {{ message() }}
    </p>
  `,
  styles: `
    :host {
      display: block;
      padding: 8px 0 14px;
      border-bottom: 1px solid var(--line);
    }
    button {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      min-height: 48px;
      padding: 0;
      border: 0;
      background: none;
      color: var(--ink);
      font: inherit;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
    }
    i {
      position: relative;
      flex: none;
      width: 54px;
      height: 32px;
      border-radius: 16px;
      background: #7d8994;
      transition: background 0.15s;
    }
    i::after {
      content: '';
      position: absolute;
      top: 3px;
      left: 3px;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.15s;
    }
    i.on {
      background: var(--accent);
    }
    i.on::after {
      transform: translateX(22px);
    }
    p {
      color: var(--ink-soft);
      font-size: 0.9375rem;
    }
    .problem {
      color: var(--danger);
    }
    @media (prefers-reduced-motion: reduce) {
      i,
      i::after {
        transition: none;
      }
    }
  `,
})
export class LocationSwitchComponent {
  protected readonly location = inject(LocationService);
  protected readonly message = computed(() => MESSAGES[this.location.state()]);
  protected readonly problem = computed(() =>
    ['blocked', 'no-signal', 'not-sent'].includes(this.location.state()),
  );
}
