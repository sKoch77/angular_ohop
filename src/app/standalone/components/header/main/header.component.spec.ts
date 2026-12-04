import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';
import { AccountFacade } from '../../../../core/facades/account.facade';
import { AuthFacade } from '../../../../core/facades/auth.facade';
import { ConfigurationsFacade } from '../../../../core/facades/configurations.facade';
import { RacesFacade } from '../../../../core/facades/races.facade';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['loadRaceRegistrations']);

    await TestBed.configureTestingModule({
      imports: [HeaderComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        { provide: RacesFacade, useValue: racesFacade },
        {
          provide: AuthFacade,
          useValue: jasmine.createSpyObj('AuthFacade', ['initKeycloak', 'loginUser', 'logoutUser'], {
            user$: of(undefined),
          }),
        },
        {
          provide: AccountFacade,
          useValue: { selectedLanguage$: of({ id: 'de_DE' }), languages$: of([{ id: 'de_DE' }]) },
        },
        { provide: ConfigurationsFacade, useValue: { baseURL$: of('') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function externalLink(href: string): HTMLAnchorElement | null {
    return element().querySelector(`.offcanvas-body a[href="${href}"]`);
  }

  it('should load the race registrations', () => {
    expect(racesFacade.loadRaceRegistrations).toHaveBeenCalledTimes(1);
  });

  it('should show the language switch, the login and the back to top button', () => {
    expect(element().querySelector('app-language-switch select')).not.toBeNull();
    expect(element().querySelector('app-login button')).not.toBeNull();
    expect(element().querySelector('app-back-to-top')).not.toBeNull();
  });

  it('should show the event name', () => {
    expect(element().querySelector('.heading-header')?.textContent?.trim()).toBe('One Hour Of Power');
  });

  it('should open the menu with the navigation in an offcanvas', () => {
    const toggle = element().querySelector('.nav-menu-button');
    const offcanvas = element().querySelector('#offcanvasNavbar');

    expect(toggle?.getAttribute('data-bs-target')).toBe('#offcanvasNavbar');
    expect(toggle?.getAttribute('aria-controls')).toBe('offcanvasNavbar');
    expect(offcanvas?.querySelector('.offcanvas-title')?.textContent).toBe('general.menu');
    expect(offcanvas?.querySelector('app-navigation .navbar-nav')).not.toBeNull();
  });

  it('should provide a close button for the menu before the navigation', () => {
    // NavigationComponent closes the menu by clicking the first offcanvas dismiss element in the document
    const firstDismiss = document.querySelector('[data-bs-dismiss="offcanvas"]');

    expect(firstDismiss?.classList).toContain('btn-close');
  });

  it('should link the social media channels in a new tab', () => {
    const instagram = externalLink('https://www.instagram.com/onehourofpower/');
    const youtube = externalLink('https://www.youtube.com/@DracoJenensis');

    expect(instagram?.title).toBe('nav.instagram.title');
    expect(instagram?.target).toBe('_blank');
    expect(youtube?.title).toBe('nav.youtube.title');
    expect(youtube?.target).toBe('_blank');
  });

  it('should link the partner clubs with their logos', () => {
    expect(externalLink('https://jkrv.de')?.querySelector('img')?.getAttribute('src')).toBe(
      'assets/img/logos/jkrv_logo.png'
    );
    expect(externalLink('https://www.kanu-thueringen.de')?.querySelector('img')?.getAttribute('src')).toBe(
      'assets/img/logos/tkv_logo.png'
    );
  });
});
