import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';
import { KeycloakRealmRole } from '../../../../../../models/keycloak/keycloak-realm-role.interface';
import { KeycloakRealmRoleData } from '../../../../../../models/keycloak/keycloak-realm-role.model';
import { KeycloakUser } from '../../../../../../models/keycloak/keycloak-user.interface';
import { UserRoleUpdateComponent } from './user-role-update.component';

describe('UserRoleUpdateComponent', () => {
  const customer: KeycloakRealmRole = { id: 'r-customer', name: 'customer' };
  const member: KeycloakRealmRole = { id: 'r-member', name: 'member' };
  const admin: KeycloakRealmRole = { id: 'r-admin', name: 'admin' };
  const offlineAccess: KeycloakRealmRole = { id: 'r-offline', name: 'offline_access' };
  const umaAuthorization: KeycloakRealmRole = { id: 'r-uma', name: 'uma_authorization' };
  const defaultRoles: KeycloakRealmRole = { id: 'r-default', name: 'default-roles-ohop' };
  const user: KeycloakUser = {
    id: 'u-1',
    username: 'anna',
    firstName: 'Anna',
    lastName: 'Zander',
    roles: [customer],
  };

  let fixture: ComponentFixture<UserRoleUpdateComponent>;
  let authFacade: jasmine.SpyObj<AuthFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    authFacade = jasmine.createSpyObj<AuthFacade>('AuthFacade', ['getAllRealmRoles', 'updateUserRole']);
    authFacade.getAllRealmRoles.and.returnValue(of([customer, member, admin]));

    await TestBed.configureTestingModule({
      imports: [UserRoleUpdateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: AuthFacade, useValue: authFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'users.management.edit.modal.title': 'Rollen von {{name}}' });
    translateService.use('de_DE');

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(UserRoleUpdateComponent);
  });

  afterEach(() => modalService.dismissAll());

  function render(currentUser: KeycloakUser = user): HTMLElement {
    fixture.componentRef.setInput('currentUser', currentUser);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function checkbox(role: 'customer' | 'member'): HTMLInputElement {
    return fixture.nativeElement.querySelector(`input[id*="_checkbox_${role}_"]`);
  }

  function toggle(role: 'customer' | 'member'): void {
    checkbox(role).click();
    fixture.detectChanges();
  }

  function clickButton(container: ParentNode, text: string): void {
    const button = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      candidate => candidate.textContent?.trim() === text
    );
    button?.click();
    TestBed.inject(ApplicationRef).tick();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function closeModalCount(): () => number {
    let count = 0;
    fixture.componentInstance.closeModal.subscribe(() => count++);
    return () => count;
  }

  function confirmUpdate(): void {
    clickButton(fixture.nativeElement, 'general.update');
    clickButton(modal() as HTMLElement, 'general.update');
  }

  it('should show the full name of the user in the title', () => {
    expect(render().querySelector('.subheader-text')?.textContent).toBe('Rollen von Anna Zander');
  });

  it('should show the username in the title when the full name is incomplete', () => {
    const element = render({ ...user, lastName: undefined });

    expect(element.querySelector('.subheader-text')?.textContent).toBe('Rollen von anna');
  });

  it('should check the roles the user currently has', () => {
    render();

    expect(checkbox('customer').checked).toBeTrue();
    expect(checkbox('member').checked).toBeFalse();
  });

  it('should show the selected roles in the confirmation dialog', () => {
    render();
    toggle('member');

    clickButton(fixture.nativeElement, 'general.update');

    const entries = Array.from(modal()?.querySelectorAll('li') ?? []).map(item => item.textContent?.trim());
    expect(entries).toEqual([
      'users.management.edit.role.customer.label:general.yes',
      'users.management.edit.role.member.label:general.yes',
    ]);
  });

  it('should assign added and unassign removed roles after confirming', () => {
    const closed = closeModalCount();
    render();
    toggle('customer');
    toggle('member');

    confirmUpdate();

    expect(authFacade.updateUserRole).toHaveBeenCalledOnceWith('u-1', [member], [customer]);
    expect(closed()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should assign an unknown realm role with its name only', () => {
    authFacade.getAllRealmRoles.and.returnValue(of(undefined));
    render();
    toggle('member');

    confirmUpdate();

    const unknownRole: KeycloakRealmRoleData = { id: '', name: 'member', description: '' };
    expect(authFacade.updateUserRole).toHaveBeenCalledOnceWith('u-1', [unknownRole], []);
  });

  it('should keep roles that are not managed by the form like admin and Keycloak default roles', () => {
    render({ ...user, roles: [admin, offlineAccess, umaAuthorization, defaultRoles, customer] });
    toggle('member');

    confirmUpdate();

    expect(authFacade.updateUserRole).toHaveBeenCalledOnceWith('u-1', [member], []);
  });

  it('should only unassign managed roles when a checkbox is cleared', () => {
    render({ ...user, roles: [admin, defaultRoles, customer] });
    toggle('customer');

    confirmUpdate();

    expect(authFacade.updateUserRole).toHaveBeenCalledOnceWith('u-1', [], [customer]);
  });

  it('should not update a user without id', () => {
    render({ ...user, id: undefined });
    toggle('member');

    confirmUpdate();

    expect(authFacade.updateUserRole).not.toHaveBeenCalled();
  });

  it('should close without updating when canceling the confirmation', () => {
    const closed = closeModalCount();
    render();
    toggle('member');

    clickButton(fixture.nativeElement, 'general.update');
    clickButton(modal() as HTMLElement, 'general.cancel');

    expect(authFacade.updateUserRole).not.toHaveBeenCalled();
    expect(closed()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should close without updating when canceling the form', () => {
    const closed = closeModalCount();
    render();

    clickButton(fixture.nativeElement, 'general.cancel');

    expect(closed()).toBe(1);
    expect(authFacade.updateUserRole).not.toHaveBeenCalled();
    expect(modal()).toBeNull();
  });
});
