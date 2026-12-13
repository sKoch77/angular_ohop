import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { AuthFacade } from '../../../../core/facades/auth.facade';
import { User } from '../../../../models/users/users.model';
import { NavigationComponent } from './navigation.component';

describe('NavigationComponent', () => {
  const memberLinks = ['/monitoring', '/planning-management'];
  const adminOnlyLinks = [
    '/news-management',
    '/accommodations-management',
    '/users-management',
    '/races-management',
    '/teams-management',
  ];

  let fixture: ComponentFixture<NavigationComponent>;
  let user$: BehaviorSubject<User | undefined>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);

    await TestBed.configureTestingModule({
      imports: [NavigationComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: AuthFacade, useValue: { user$: user$ as AuthFacade['user$'] } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NavigationComponent);
  });

  function links(user?: User): string[] {
    user$.next(user);
    fixture.detectChanges();
    return Array.from<HTMLAnchorElement>(fixture.nativeElement.querySelectorAll('a[href]'))
      .map(link => link.getAttribute('href') as string)
      .filter(href => href !== '#');
  }

  function managementToggle(): HTMLElement | null {
    const toggles = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.dropdown-toggle'));
    return toggles.find(toggle => toggle.textContent?.trim() === 'nav.management') ?? null;
  }

  it('should show the public pages to everyone', () => {
    expect(links()).toEqual([
      '/home',
      '/organizational',
      '/registration',
      '/teams',
      '/race-info#rules-section',
      '/race-info#journey-section',
      '/results',
      '/statistics',
      '/guestbook',
      '/paddle-market',
      '/accommodations',
      '/imprint',
      '/privacy-policy',
    ]);
  });

  it('should hide the management for anonymous users', () => {
    expect(links()).not.toContain(jasmine.stringMatching('management|monitoring'));
    expect(managementToggle()).toBeNull();
  });

  it('should hide the management for users without role', () => {
    links({ username: 'max', isAdmin: false, isMember: false });

    expect(managementToggle()).toBeNull();
  });

  it('should show monitoring and planning to members', () => {
    const memberView = links({ username: 'max', isAdmin: false, isMember: true });

    expect(managementToggle()).not.toBeNull();
    memberLinks.forEach(link => expect(memberView).toContain(link));
    adminOnlyLinks.forEach(link => expect(memberView).not.toContain(link));
  });

  it('should show the complete management to admins', () => {
    const adminView = links({ username: 'admin', isAdmin: true, isMember: false });

    expect(managementToggle()).not.toBeNull();
    [...memberLinks, ...adminOnlyLinks].forEach(link => expect(adminView).toContain(link));
  });

  describe('closeOffcanvasAndNavigate', () => {
    let closeButton: HTMLButtonElement;

    beforeEach(() => {
      // the offcanvas close button of the header precedes the navigation in the document
      closeButton = document.createElement('button');
      closeButton.setAttribute('data-bs-dismiss', 'offcanvas');
      document.body.prepend(closeButton);
    });

    afterEach(() => closeButton.remove());

    it('should navigate to the section of the page and close the offcanvas afterwards', fakeAsync(() => {
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      const close = spyOn(closeButton, 'click');

      fixture.componentInstance.closeOffcanvasAndNavigate('/race-info', 'rules-section');

      expect(navigate).toHaveBeenCalledOnceWith(['/race-info'], { fragment: 'rules-section' });
      tick(99);
      expect(close).not.toHaveBeenCalled();
      tick(1);
      expect(close).toHaveBeenCalledTimes(1);
    }));
  });
});
