import { TestBed } from '@angular/core/testing';
import { ɵclone as clone } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { KeycloakRealmRole } from '../../../../../../../models/keycloak/keycloak-realm-role.interface';
import { UserRoleUpdateFormlyModel } from './user-role-update-form.component';

describe('UserRoleUpdateFormlyModel', () => {
  let model: UserRoleUpdateFormlyModel;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    model = TestBed.runInInjectionContext(() => new UserRoleUpdateFormlyModel());
  });

  it('should select the roles the user has', () => {
    const roles: KeycloakRealmRole[] = [
      { id: 'r1', name: 'customer' },
      { id: 'r2', name: 'admin' },
    ];

    model.fullFillModel(roles);

    expect({ customer: model.customer, member: model.member }).toEqual({
      customer: true,
      member: false,
    });
  });

  it('should match the role names case-insensitively', () => {
    model.fullFillModel([{ id: 'r1', name: 'Member' }]);

    expect(model.member).toBeTrue();
  });

  it('should select no role for a user without roles', () => {
    model.fullFillModel([]);

    expect([model.customer, model.member]).toEqual([false, false]);
  });

  it('should only offer the customer and member role as checkboxes', () => {
    expect(model.getFormFields().map(field => [field.key, field.type])).toEqual([
      ['customer', 'checkbox'],
      ['member', 'checkbox'],
    ]);
  });

  it('should translate the checkbox labels', () => {
    expect(model.getFormFields().map(field => field.props.label)).toEqual([
      'users.management.edit.role.customer.label',
      'users.management.edit.role.member.label',
    ]);
  });

  it('should keep the translate service out of the model copy of ngx-formly', () => {
    model.fullFillModel([{ id: 'r1', name: 'member' }]);

    expect(Object.values(clone(model)).some(value => value instanceof TranslateService)).toBeFalse();
  });
});
