import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideTranslateService } from '@ngx-translate/core';
import { UserRoleUpdateConfirmationDialogComponent } from './user-role-update-confirmation-dialog.component';

describe('UserRoleUpdateConfirmationDialogComponent', () => {
  let fixture: ComponentFixture<UserRoleUpdateConfirmationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [UserRoleUpdateConfirmationDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserRoleUpdateConfirmationDialogComponent);
  });

  function render(formGroup: FormGroup): HTMLElement {
    fixture.componentRef.setInput('formGroup', formGroup);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function entries(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('li')).map(item => item.textContent?.trim() ?? '');
  }

  it('should ask for the update and show the selected roles', () => {
    const element = render(new FormGroup({ customer: new FormControl(false), member: new FormControl(true) }));

    expect(element.querySelector('p')?.textContent).toBe('users.management.edit.confirmation.modal.question');
    expect(element.querySelector('h4')?.textContent).toBe('general.form.data:');
    expect(entries(element)).toEqual([
      'users.management.edit.role.customer.label:general.no',
      'users.management.edit.role.member.label:general.yes',
    ]);
  });

  it('should hide the question for an invalid form', () => {
    const element = render(
      new FormGroup({ customer: new FormControl(false, Validators.requiredTrue), member: new FormControl(false) })
    );

    expect(element.querySelector('p')).toBeNull();
    expect(element.querySelector('h4')).toBeNull();
    expect(entries(element)).toEqual([
      'users.management.edit.role.customer.label:general.no',
      'users.management.edit.role.member.label:general.no',
    ]);
  });

  it('should show the roles as not selected when they are missing in the form', () => {
    expect(entries(render(new FormGroup({})))).toEqual([
      'users.management.edit.role.customer.label:general.no',
      'users.management.edit.role.member.label:general.no',
    ]);
  });
});
