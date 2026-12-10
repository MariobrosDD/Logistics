import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRACKING_URL } from '../../core/tracking-url';
import { TrackingLinkComponent } from './tracking-link.component';

const LINK = 'https://track.test/token-1234567890';

describe('TrackingLinkComponent', () => {
  let fixture: ComponentFixture<TrackingLinkComponent>;
  let element: HTMLElement;
  const writeText = vi.fn();

  const copy = async () => {
    element.querySelector('button')?.click();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(() => {
    writeText.mockReset();
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    TestBed.configureTestingModule({
      providers: [{ provide: TRACKING_URL, useValue: 'https://track.test' }],
    });
    fixture = TestBed.createComponent(TrackingLinkComponent);
    fixture.componentRef.setInput('token', 'token-1234567890');
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  afterEach(() => vi.unstubAllGlobals());

  it('copies the public link of the order', async () => {
    writeText.mockResolvedValue(undefined);
    await copy();
    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(element.textContent).toContain('Link copied');
  });

  it('shows the link when the browser blocks the copy', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    await copy();
    expect(element.querySelector('.link')?.textContent).toBe(LINK);
  });

  it('opens the same link', () => {
    expect(element.querySelector('a')?.getAttribute('href')).toBe(LINK);
  });
});

describe('TRACKING_URL', () => {
  it('reads the address from the page without the trailing slash', () => {
    const meta = document.createElement('meta');
    meta.name = 'tracking-url';
    meta.content = 'https://track.test/';
    document.head.append(meta);
    expect(TestBed.inject(TRACKING_URL)).toBe('https://track.test');
    meta.remove();
  });
});
