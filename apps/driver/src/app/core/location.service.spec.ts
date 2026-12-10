import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@logistics/session';
import { of, throwError } from 'rxjs';
import { DeliveriesApi } from './deliveries.api';
import { LocationService } from './location.service';

describe('LocationService', () => {
  const isAuthenticated = signal(true);
  const reportLocation = vi.fn();
  const watchPosition = vi.fn();
  const clearWatch = vi.fn();
  let service: LocationService;

  const move = (latitude: number) =>
    watchPosition.mock.calls[0][0]({ coords: { latitude, longitude: -58 } });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    localStorage.clear();
    isAuthenticated.set(true);
    reportLocation.mockReset().mockReturnValue(of(undefined));
    watchPosition.mockReset().mockReturnValue(7);
    clearWatch.mockReset();
    vi.stubGlobal('navigator', { geolocation: { watchPosition, clearWatch } });
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { isAuthenticated } },
        { provide: DeliveriesApi, useValue: { reportLocation } },
      ],
    });
    service = TestBed.inject(LocationService);
    TestBed.tick();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('does not ask for the position until the driver turns it on', () => {
    expect(watchPosition).not.toHaveBeenCalled();
    service.share(true);
    TestBed.tick();
    expect(watchPosition).toHaveBeenCalledOnce();
  });

  it('sends the position at most every ten seconds', () => {
    service.share(true);
    TestBed.tick();
    move(-34.1);
    move(-34.2);
    expect(reportLocation).toHaveBeenCalledOnce();
    expect(service.state()).toBe('sharing');
    vi.setSystemTime(Date.now() + 10_000);
    move(-34.3);
    expect(reportLocation).toHaveBeenLastCalledWith({ lat: -34.3, lng: -58 });
  });

  it('stops and forgets the choice on sign out', () => {
    service.share(true);
    TestBed.tick();
    isAuthenticated.set(false);
    TestBed.tick();
    expect(clearWatch).toHaveBeenCalledWith(7);
    expect(service.point()).toBeNull();
    isAuthenticated.set(true);
    TestBed.tick();
    expect(service.on()).toBe(false);
  });

  it('tells when the position is blocked or not sent', () => {
    service.share(true);
    TestBed.tick();
    watchPosition.mock.calls[0][1]({ code: 1, PERMISSION_DENIED: 1 });
    expect(service.state()).toBe('blocked');
    reportLocation.mockReturnValue(throwError(() => new Error('offline')));
    move(-34.1);
    expect(service.state()).toBe('not-sent');
  });
});
