import { Component, computed, input } from '@angular/core';
import { OrderStatus } from '@logistics/shared';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONES } from '../core/order-status';

@Component({
  selector: 'panel-status-badge',
  template: `<span class="badge" [attr.data-tone]="tone()">{{
    label()
  }}</span>`,
})
export class StatusBadgeComponent {
  readonly status = input.required<OrderStatus>();
  protected readonly label = computed(() => ORDER_STATUS_LABELS[this.status()]);
  protected readonly tone = computed(() => ORDER_STATUS_TONES[this.status()]);
}
