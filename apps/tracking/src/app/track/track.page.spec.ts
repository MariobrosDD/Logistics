import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OrderStatus, TrackingView } from '@logistics/shared';
import { TrackMapComponent } from './track-map.component';
import { TrackPage } from './track.page';

const URL = '/api/tracking/token-1234567890';

const delivered: TrackingView = {
  code: 'ORD-ABCD2345',
  status: OrderStatus.Delivered,
  dropoffAddress: 'Av. Cabildo 2000',
  dropoffLocation: { lat: -34.56, lng: -58.45 },
  driver: null,
  history: [
    { status: OrderStatus.Created, at: '2026-12-09T10:00:00.000Z' },
    { status: OrderStatus.Delivered, at: '2026-12-09T11:00:00.000Z' },
  ],
  createdAt: '2026-12-09T10:00:00.000Z',
  deliveredAt: '2026-12-09T11:00:00.000Z',
};

describe('TrackPage', () => {
  let fixture: ComponentFixture<TrackPage>;
  let http: HttpTestingController;

  const heading = () =>
    (fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent;
  const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

  beforeEach(async () => {
    vi.useFakeTimers();
    TestBed.overrideComponent(TrackMapComponent, {
      set: { template: '<div #container></div>' },
    });
    vi.spyOn(
      TrackMapComponent.prototype as unknown as { render(): void },
      'render',
    ).mockImplementation(() => undefined);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TrackPage);
    fixture.componentRef.setInput('token', 'token-1234567890');
    fixture.detectChanges();
    await tick();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the order and stops refreshing once delivered', async () => {
    http.expectOne(URL).flush(delivered);
    fixture.detectChanges();
    expect(heading()).toContain('was delivered');
    await tick(60_000);
    http.expectNone(URL);
  });

  it('keeps the last update when a refresh fails', async () => {
    http.expectOne(URL).flush({
      ...delivered,
      status: OrderStatus.Created,
      history: delivered.history.slice(0, 1),
    });
    await tick(20_000);
    http.expectOne(URL).error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(heading()).toContain('waiting for a driver');
    expect(fixture.nativeElement.textContent).toContain(
      'This is the last update we got',
    );
  });

  it('always offers a way back', () => {
    http.expectOne(URL).flush(delivered);
    fixture.detectChanges();
    const back = (fixture.nativeElement as HTMLElement).querySelector('.back');
    expect(back?.textContent).toContain('Track another order');
    expect(back?.getAttribute('href')).toBe('/');
  });

  it('explains that the link is wrong and stops asking', async () => {
    http.expectOne(URL).flush({}, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(heading()).toContain("We can't find this order");
    await tick(60_000);
    http.expectNone(URL);
  });
});
