import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';
import { KeycloakUser } from '../../../../../../models/keycloak/keycloak-user.interface';
import { UserListComponent } from './user-list.component';

describe('UserListComponent', () => {
  const member = { id: 'r-1', name: 'member' };
  const customer = { id: 'r-2', name: 'customer' };
  const admin = { id: 'r-3', name: 'admin' };

  const anna: KeycloakUser = {
    id: 'u-1',
    username: 'zora',
    firstName: 'Anna',
    lastName: 'Zander',
    email: 'anna@example.com',
    roles: [member],
  };
  const bernd: KeycloakUser = {
    id: 'u-2',
    username: 'alpha',
    firstName: 'Bernd',
    lastName: 'Yilmaz',
    email: 'bernd@example.com',
    roles: [customer],
  };
  const carla: KeycloakUser = {
    id: 'u-3',
    username: 'carla',
    firstName: 'Carla',
    lastName: 'Xu',
    email: 'carla@example.com',
    roles: [admin, member],
  };

  let fixture: ComponentFixture<UserListComponent>;
  let authFacade: jasmine.SpyObj<AuthFacade>;
  let users$: BehaviorSubject<KeycloakUser[]>;
  let modalService: NgbModal;

  beforeEach(async () => {
    users$ = new BehaviorSubject<KeycloakUser[]>([anna, bernd, carla]);
    authFacade = jasmine.createSpyObj<AuthFacade>('AuthFacade', [
      'loadKeycloakUsers',
      'getAllRealmRoles',
      'deleteUser',
      'sendGDPREmail',
      'updateUserRole',
    ]);
    authFacade.getAllRealmRoles.and.returnValue(of([member, customer, admin]));

    await TestBed.configureTestingModule({
      imports: [UserListComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: AuthFacade, useValue: authFacade },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(UserListComponent);
    fixture.componentRef.setInput('users$', users$);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function rows(): string[][] {
    return Array.from(element().querySelectorAll('tbody tr')).map(row =>
      Array.from(row.querySelectorAll('td'))
        .slice(0, 3)
        .map(cell => cell.textContent?.replace(/\s+/g, ' ').trim() ?? '')
    );
  }

  function firstNames(): string[] {
    return rows().map(row => row[0].split(' ')[0]);
  }

  function search(term: string): void {
    const input = element().querySelector('#table-filtering-search') as HTMLInputElement;
    input.value = term;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function clickHeader(index: number): void {
    element().querySelectorAll<HTMLElement>('thead th')[index].click();
    fixture.detectChanges();
  }

  function clickRowButton(rowIndex: number, title: string): void {
    const row = element().querySelectorAll('tbody tr')[rowIndex];
    (row.querySelector(`button[title="${title}"]`) as HTMLButtonElement).click();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function clickModalButton(text: string): void {
    const button = Array.from(modal()?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
      candidate => candidate.textContent?.trim() === text
    );
    button?.click();
    TestBed.inject(ApplicationRef).tick();
  }

  it('should not load the keycloak users itself because the parent component already does', () => {
    expect(authFacade.loadKeycloakUsers).not.toHaveBeenCalled();
  });

  describe('table', () => {
    it('should show name, email and roles of every user', () => {
      expect(rows()).toEqual([
        ['Anna Zander', 'anna@example.com', 'member'],
        ['Bernd Yilmaz', 'bernd@example.com', 'customer'],
        ['Carla Xu', 'carla@example.com', 'admin member'],
      ]);
    });

    it('should show a hint when there are no users', () => {
      users$.next([]);
      fixture.detectChanges();

      expect(rows()).toEqual([['users.management.search.filter.not-found']]);
    });
  });

  describe('filter', () => {
    it('should filter by last name case-insensitively', () => {
      search('XU');

      expect(firstNames()).toEqual(['Carla']);
    });

    it('should filter by email', () => {
      search('bernd@');

      expect(firstNames()).toEqual(['Bernd']);
    });

    it('should filter by role', () => {
      search('member');

      expect(firstNames()).toEqual(['Anna', 'Carla']);
    });

    it('should handle users without optional data', () => {
      users$.next([{ id: 'u-4', username: 'ghost' }, anna]);
      fixture.detectChanges();

      search('anna');

      expect(firstNames()).toEqual(['Anna']);
    });
  });

  describe('sorting', () => {
    it('should sort by email ascending and descending', () => {
      clickHeader(1);
      expect(firstNames()).toEqual(['Anna', 'Bernd', 'Carla']);

      clickHeader(1);
      expect(firstNames()).toEqual(['Carla', 'Bernd', 'Anna']);
    });

    it('should sort by the joined role names', () => {
      clickHeader(2);

      expect(firstNames()).toEqual(['Carla', 'Bernd', 'Anna']);
    });

    it('should sort by the displayed name ascending and descending', () => {
      clickHeader(0);
      expect(firstNames()).toEqual(['Anna', 'Bernd', 'Carla']);

      clickHeader(0);
      expect(firstNames()).toEqual(['Carla', 'Bernd', 'Anna']);
    });

    it('should sort users with the same first name by last name', () => {
      const annaAlbers: KeycloakUser = { id: 'u-5', username: 'zzz', firstName: 'Anna', lastName: 'Albers' };
      users$.next([anna, annaAlbers]);
      fixture.detectChanges();

      clickHeader(0);

      expect(rows().map(row => row[0])).toEqual(['Anna Albers', 'Anna Zander']);
    });
  });

  describe('pagination', () => {
    beforeEach(() => {
      users$.next(
        Array.from({ length: 11 }, (_, index) => ({
          id: `u-${index}`,
          firstName: `User${String(index + 1).padStart(2, '0')}`,
          lastName: 'Test',
          email: `user${index}@example.com`,
        }))
      );
      fixture.detectChanges();
    });

    it('should show ten users per page', () => {
      expect(firstNames().length).toBe(10);
    });

    it('should show the remaining users on the next page', async () => {
      const nextPage = Array.from(element().querySelectorAll<HTMLElement>('ngb-pagination .page-link')).find(
        link => link.textContent?.trim() === '2'
      );

      nextPage?.click();
      // ngb-pagination emits pageChange asynchronously
      await fixture.whenStable();
      fixture.detectChanges();

      expect(firstNames()).toEqual(['User11']);
    });
  });

  describe('deletion', () => {
    beforeEach(() => {
      const translateService = TestBed.inject(TranslateService);
      translateService.setTranslation('de_DE', { 'users.management.delete.modal.description': 'Löschen: [{{name}}]' });
      translateService.use('de_DE');
    });

    it('should show the name of the user to delete in the confirmation', () => {
      clickRowButton(1, 'users.management.delete.button.tooltip');

      expect(modal()?.querySelector('.modal-body p')?.textContent).toBe('Löschen: [Bernd Yilmaz]');
    });

    it('should show the username in the confirmation when the full name is incomplete', () => {
      users$.next([{ ...anna, lastName: undefined }]);
      fixture.detectChanges();

      clickRowButton(0, 'users.management.delete.button.tooltip');

      expect(modal()?.querySelector('.modal-body p')?.textContent).toBe('Löschen: [zora]');
    });

    it('should delete the user after confirming', () => {
      clickRowButton(1, 'users.management.delete.button.tooltip');

      clickModalButton('general.yes');

      expect(authFacade.deleteUser).toHaveBeenCalledOnceWith('u-2');
      expect(modal()).toBeNull();
    });

    it('should not delete the user when declining', () => {
      clickRowButton(1, 'users.management.delete.button.tooltip');

      clickModalButton('general.no');

      expect(authFacade.deleteUser).not.toHaveBeenCalled();
      expect(modal()).toBeNull();
    });

    it('should not delete a user without id', () => {
      users$.next([{ username: 'ghost', firstName: 'Ghost' }]);
      fixture.detectChanges();
      clickRowButton(0, 'users.management.delete.button.tooltip');

      clickModalButton('general.yes');

      expect(authFacade.deleteUser).not.toHaveBeenCalled();
    });
  });

  describe('GDPR request', () => {
    it('should send the GDPR email to the user after confirming', () => {
      clickRowButton(2, 'users.management.gdpr.button.tooltip');
      expect(modal()?.querySelector('.modal-body p')?.textContent).toBe('users.management.gdpr.modal.description');

      clickModalButton('general.email.button');

      expect(authFacade.sendGDPREmail).toHaveBeenCalledOnceWith(carla);
      expect(modal()).toBeNull();
    });

    it('should not send the GDPR email when canceling', () => {
      clickRowButton(2, 'users.management.gdpr.button.tooltip');

      clickModalButton('general.cancel');

      expect(authFacade.sendGDPREmail).not.toHaveBeenCalled();
    });
  });

  describe('role update', () => {
    function roleUpdateSlot(): HTMLElement | null {
      return element().querySelector('app-user-role-update');
    }

    it('should open the role update for the selected user', () => {
      clickRowButton(1, 'users.management.edit.button.tooltip');

      const customerCheckbox = roleUpdateSlot()?.querySelector<HTMLInputElement>('input[id*="_checkbox_customer_"]');
      expect(customerCheckbox?.checked).toBeTrue();
    });

    it('should close the role update when clicking edit again', () => {
      clickRowButton(1, 'users.management.edit.button.tooltip');
      clickRowButton(1, 'users.management.edit.button.tooltip');

      expect(roleUpdateSlot()).toBeNull();
    });

    it('should close the role update when it is canceled', () => {
      clickRowButton(1, 'users.management.edit.button.tooltip');

      const cancel = Array.from(roleUpdateSlot()?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
        button => button.textContent?.trim() === 'general.cancel'
      );
      cancel?.click();
      fixture.detectChanges();

      expect(roleUpdateSlot()).toBeNull();
    });
  });
});
