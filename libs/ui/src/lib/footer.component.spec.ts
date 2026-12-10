import { TestBed } from '@angular/core/testing';
import { version } from '../../../../package.json';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  it('shows the logo, the version and the maker', () => {
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('ui-logo path')).not.toBeNull();
    expect(element.textContent).toContain(`v${version}`);
    expect(element.textContent).toContain('Powered by MadeJade');
  });
});
