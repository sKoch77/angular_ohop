import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { AuthFacade } from '../../../../core/facades/auth.facade';
import { User } from '../../../../models/users/users.model';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let user$: BehaviorSubject<User | undefined>;
  let authFacade: jasmine.SpyObj<AuthFacade>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);
    authFacade = jasmine.createSpyObj<AuthFacade>('AuthFacade', ['initKeycloak', 'loginUser', 'logoutUser'], {
      user$: user$ as AuthFacade['user$'],
    });

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideTranslateService(), { provide: AuthFacade, useValue: authFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
  });

  function button(): HTMLButtonElement {
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('button');
  }

  it('should initialize keycloak', () => {
    fixture.detectChanges();

    expect(authFacade.initKeycloak).toHaveBeenCalledTimes(1);
  });

  describe('not logged in', () => {
    it('should show the login button', () => {
      expect(button().textContent?.trim()).toBe('general.login');
      expect(button().querySelector('.bi-box-arrow-in-right')).not.toBeNull();
    });

    it('should start the login on click', () => {
      button().click();

      expect(authFacade.loginUser).toHaveBeenCalledTimes(1);
      expect(authFacade.logoutUser).not.toHaveBeenCalled();
    });
  });

  describe('logged in', () => {
    beforeEach(() => user$.next({ username: 'max', isAdmin: false, isMember: true }));

    it('should show the logout button', () => {
      expect(button().textContent?.trim()).toBe('general.logout');
      expect(button().querySelector('.bi-box-arrow-left')).not.toBeNull();
    });

    it('should log out on click', () => {
      button().click();

      expect(authFacade.logoutUser).toHaveBeenCalledTimes(1);
      expect(authFacade.loginUser).not.toHaveBeenCalled();
    });
  });

  it('should switch back to the login button after logout', () => {
    user$.next({ username: 'max', isAdmin: false, isMember: false });
    button();

    user$.next(undefined);

    expect(button().textContent?.trim()).toBe('general.login');
  });

  it('should use the secondary button style', () => {
    expect(button().classList).toContain('btn-outline-secondary');
  });
});
