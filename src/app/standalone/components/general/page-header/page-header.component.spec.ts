import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from './page-header.component';

@Component({
  imports: [PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <app-page-header activePage="nav.races" title="races.title" description="races.description">
      <button type="button" class="projected">Anmelden</button>
    </app-page-header>
  `,
})
class HostComponent {}

describe('PageHeaderComponent', () => {
  let fixture: ComponentFixture<PageHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHeaderComponent, HostComponent],
      providers: [provideTranslateService(), provideRouter([])],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'nav.home': 'Home',
      'nav.races': 'Rennen',
      'races.title': 'Rennen & Ergebnisse',
      'races.description': 'Alle Rennen im <b>Überblick</b>',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(PageHeaderComponent);
    fixture.componentRef.setInput('activePage', 'nav.races');
    fixture.componentRef.setInput('title', 'races.title');
    fixture.componentRef.setInput('description', 'races.description');
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  it('should show the translated title as page heading', () => {
    expect(element().querySelector('h1')?.textContent).toBe('Rennen & Ergebnisse');
  });

  it('should render the translated description as html', () => {
    const description = element().querySelector('.header-content > p');

    expect(description?.textContent).toBe('Alle Rennen im Überblick');
    expect(description?.querySelector('b')?.textContent).toBe('Überblick');
  });

  it('should show the event name above the heading', () => {
    expect(element().querySelector('app-page-section-title .subheader-text')?.textContent).toBe('One Hour of Power');
  });

  describe('breadcrumb', () => {
    function items(): HTMLElement[] {
      return Array.from(element().querySelectorAll<HTMLElement>('nav[aria-label="breadcrumb"] .breadcrumb-item'));
    }

    it('should link to the home page first', () => {
      const home = items()[0].querySelector('a');

      expect(home?.textContent).toBe('Home');
      expect(home?.getAttribute('href')).toBe('/home');
    });

    it('should navigate to the home page within the application', async () => {
      const router = TestBed.inject(Router);
      const navigateByUrl = spyOn(router, 'navigateByUrl').and.resolveTo(true);

      items()[0].querySelector('a')?.click();

      expect(navigateByUrl).toHaveBeenCalledTimes(1);
      expect(router.serializeUrl(navigateByUrl.calls.mostRecent().args[0] as UrlTree)).toBe('/home');
    });

    it('should show the translated active page as current page', () => {
      const active = items()[1];

      expect(active.textContent).toBe('Rennen');
      expect(active.classList).toContain('active');
      expect(active.getAttribute('aria-current')).toBe('page');
    });

    it('should follow changes of the active page', () => {
      fixture.componentRef.setInput('activePage', 'nav.home');
      fixture.detectChanges();

      expect(items()[1].textContent).toBe('Home');
    });
  });

  it('should show projected content below the description', () => {
    const hostFixture = TestBed.createComponent(HostComponent);
    hostFixture.detectChanges();

    const content = hostFixture.nativeElement.querySelector('.header-content');
    expect(content.lastElementChild?.classList).toContain('projected');
    expect(content.querySelector('.projected')?.textContent).toBe('Anmelden');
  });

  describe('UC-001: Theme wählen', () => {
    const initialTheme = document.documentElement.getAttribute('data-theme');

    afterEach(() => {
      if (initialTheme) {
        document.documentElement.setAttribute('data-theme', initialTheme);
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    });

    function channels(color: string): number[] {
      return (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    }

    function luminance([r, g, b]: number[]): number {
      const channel = (value: number) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    }

    function contrast(foreground: number[], background: number[]): number {
      const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
      return (lighter + 0.05) / (darker + 0.05);
    }

    it('NFR-003: should show the page heading in Theme Light with at least 3:1 on every colour of its background', () => {
      document.documentElement.setAttribute('data-theme', 'light');
      const heading = channels(getComputedStyle(element().querySelector('h1') as HTMLElement).color);
      const backgroundStops = (
        getComputedStyle(element().querySelector('.page-header') as HTMLElement).backgroundImage.match(
          /rgba?\([^)]*\)/g
        ) ?? []
      ).map(channels);

      expect(backgroundStops.length).withContext('colours of the background gradient').toBeGreaterThan(0);
      backgroundStops.forEach(stop =>
        expect(contrast(heading, stop))
          .withContext(`on rgb(${stop.join(', ')})`)
          .toBeGreaterThanOrEqual(3)
      );
    });
  });
});
