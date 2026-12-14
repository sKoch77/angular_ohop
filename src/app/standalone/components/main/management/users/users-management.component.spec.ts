import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { KeycloakUser } from '../../../../../models/keycloak/keycloak-user.interface';
import { UsersManagementComponent } from './users-management.component';

describe('UsersManagementComponent', () => {
  const user: KeycloakUser = {
    id: 'u-1',
    username: 'anna',
    firstName: 'Anna',
    lastName: 'Zander',
    email: 'anna@example.com',
    roles: [{ id: 'r-1', name: 'member' }],
  };

  let fixture: ComponentFixture<UsersManagementComponent>;
  let authFacade: jasmine.SpyObj<AuthFacade>;

  beforeEach(async () => {
    authFacade = jasmine.createSpyObj<AuthFacade>('AuthFacade', [
      'loadKeycloakUsers',
      'getAllUsers',
      'getAllRealmRoles',
      'deleteUser',
      'sendGDPREmail',
      'updateUserRole',
    ]);
    authFacade.getAllUsers.and.returnValue(of([user]));
    authFacade.getAllRealmRoles.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [UsersManagementComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: AuthFacade, useValue: authFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersManagementComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  it('should load the keycloak users exactly once', () => {
    expect(authFacade.loadKeycloakUsers).toHaveBeenCalledTimes(1);
  });

  it('should show the page header and the table subtitle', () => {
    expect(element().querySelector('app-page-header h1')?.textContent).toBe('users.management.user.heading');
    expect(element().querySelector('app-page-section .subheader-text')?.textContent).toBe(
      'users.management.user.table.subtitle'
    );
  });

  it('should list the users of the facade', () => {
    const cells = Array.from(element().querySelectorAll('app-user-list tbody td')).map(cell =>
      cell.textContent?.replace(/\s+/g, ' ').trim()
    );

    expect(cells.slice(0, 3)).toEqual(['Anna Zander', 'anna@example.com', 'member']);
  });
});
