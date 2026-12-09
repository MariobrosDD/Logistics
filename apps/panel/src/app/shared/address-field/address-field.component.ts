import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { GeoPoint } from '@logistics/shared';
import {
  debounceTime,
  distinctUntilChanged,
  of,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { AddressSuggestion, GeocodingApi } from '../../core/api/geocoding.api';

let nextId = 0;

@Component({
  selector: 'panel-address-field',
  imports: [ReactiveFormsModule],
  template: `
    <div class="address" [class.up]="openUp()">
      <input
        [formControl]="control()"
        [placeholder]="placeholder()"
        autocomplete="off"
        spellcheck="false"
        role="combobox"
        aria-autocomplete="list"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="listId"
        [attr.aria-activedescendant]="
          open() && active() >= 0 ? listId + '-' + active() : null
        "
        (input)="onInput()"
        (keydown)="onKey($event)"
        (focus)="onFocus()"
        (blur)="close()"
      />
      @if (searching()) {
        <span class="spinner" aria-hidden="true"></span>
      }
      @if (open()) {
        <ul [id]="listId" role="listbox">
          @for (item of suggestions(); track item.id; let i = $index) {
            <li
              [id]="listId + '-' + i"
              role="option"
              [attr.aria-selected]="i === active()"
              [class.active]="i === active()"
              (mousedown)="$event.preventDefault()"
              (mouseenter)="active.set(i)"
              tabindex="-1"
              (click)="choose(item)"
              (keydown.enter)="choose(item)"
            >
              <strong>{{ item.title }}</strong>
              @if (item.subtitle) {
                <span>{{ item.subtitle }}</span>
              }
            </li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .address {
      position: relative;
    }
    input {
      width: 100%;
      box-sizing: border-box;
      padding: 0.6rem 2.25rem 0.6rem 0.75rem;
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      background: #fff;
      color: var(--black);
      font: inherit;
      outline: none;
    }
    input:hover {
      border-color: #a3a3a3;
    }
    input:focus {
      border-color: var(--black);
      box-shadow: inset 0 0 0 1px var(--black);
    }
    .spinner {
      position: absolute;
      top: 50%;
      right: 12px;
      width: 14px;
      height: 14px;
      margin-top: -7px;
      border: 2px solid var(--border-strong);
      border-top-color: var(--black);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    ul {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: 1000;
      max-height: 300px;
      overflow-y: auto;
      margin: 0;
      padding: 4px;
      list-style: none;
      border: 1px solid var(--black);
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 12px 32px rgb(0 0 0 / 0.12);
    }
    .up ul {
      top: auto;
      bottom: calc(100% + 4px);
    }
    li {
      display: flex;
      flex-direction: column;
      gap: 1px;
      padding: 0.5rem 0.6rem;
      border-radius: 6px;
      cursor: pointer;
      strong {
        font-weight: 600;
        color: var(--black);
      }
      span {
        font-size: 0.8rem;
        color: var(--muted);
      }
    }
    li.active {
      background: var(--subtle);
    }
  `,
})
export class AddressFieldComponent {
  private readonly geocoding = inject(GeocodingApi);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly control = input.required<FormControl<string>>();
  readonly placeholder = input('');
  readonly near = input<GeoPoint | null>(null);
  readonly picked = output<AddressSuggestion>();

  protected readonly listId = `address-${nextId++}`;
  protected readonly suggestions = signal<AddressSuggestion[]>([]);
  protected readonly active = signal(-1);
  protected readonly searching = signal(false);
  protected readonly focused = signal(false);
  protected readonly openUp = signal(false);
  protected readonly open = computed(
    () => this.focused() && this.suggestions().length > 0,
  );

  private readonly queries = new Subject<string>();
  private typing = false;

  constructor() {
    const subscription = this.queries
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        tap((query) => this.searching.set(query.length >= 3)),
        switchMap((query) =>
          query.length >= 3
            ? this.geocoding.search(query, this.near())
            : of([]),
        ),
      )
      .subscribe((items) => {
        this.searching.set(false);
        if (!this.typing) {
          return;
        }
        this.suggestions.set(items);
        this.active.set(items.length ? 0 : -1);
        this.updateDirection();
      });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  protected onInput(): void {
    this.typing = true;
    this.focused.set(true);
    this.queries.next(this.control().value.trim());
  }

  protected onFocus(): void {
    this.focused.set(true);
    this.updateDirection();
  }

  protected close(): void {
    this.focused.set(false);
  }

  protected onKey(event: KeyboardEvent): void {
    const items = this.suggestions();
    if (!this.open()) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.active.set((this.active() + 1) % items.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.active.set((this.active() - 1 + items.length) % items.length);
    } else if (event.key === 'Enter' && this.active() >= 0) {
      event.preventDefault();
      this.choose(items[this.active()]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.suggestions.set([]);
    }
  }

  protected choose(item: AddressSuggestion): void {
    this.control().setValue(item.address);
    this.control().markAsDirty();
    this.typing = false;
    this.searching.set(false);
    this.suggestions.set([]);
    this.picked.emit(item);
  }

  private updateDirection(): void {
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.openUp.set(window.innerHeight - rect.bottom < 320 && rect.top > 320);
  }
}
