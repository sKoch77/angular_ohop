import { Component, DestroyRef, OnInit, TemplateRef, ChangeDetectionStrategy, output, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { map } from 'rxjs';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';
import { KeycloakRealmRoleData } from '../../../../../../models/keycloak/keycloak-realm-role.model';
import { KeycloakUser } from '../../../../../../models/keycloak/keycloak-user.interface';
import { ConfirmDialogComponent } from '../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../general/page-section/page-section-title/page-section-title.component';
import { UserRoleUpdateConfirmationDialogComponent } from './user-role-update-confirmation-dialog/user-role-update-confirmation-dialog.component';
import { UserRoleUpdateFormlyModel } from './user-role-update-form/user-role-update-form.component';

@Component({
  selector: 'app-user-role-update',
  templateUrl: './user-role-update.component.html',
  styleUrls: ['./user-role-update.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ReactiveFormsModule,
    FormlyModule,
    TranslatePipe,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    UserRoleUpdateConfirmationDialogComponent,
  ],
})
export class UserRoleUpdateComponent implements OnInit {
  readonly currentUser = input.required<KeycloakUser>();
  readonly closeModal = output<void>();

  keycloakRealmRoles!: KeycloakRealmRoleData[];
  userRoleForm: FormGroup;
  userRoleModel: UserRoleUpdateFormlyModel;
  userRoleFields!: Array<FormlyFieldConfig>;

  constructor(
    private authFacade: AuthFacade,
    private destroyRef: DestroyRef,
    private modalService: NgbModal,
    private translateService: TranslateService
  ) {
    this.userRoleModel = new UserRoleUpdateFormlyModel(this.translateService);
    this.userRoleForm = new FormGroup({});
    this.userRoleFields = this.userRoleModel.getFormFields();
  }

  ngOnInit(): void {
    this.userRoleModel.fullFillModel(this.currentUser().roles ?? []);
    this.userRoleForm.patchValue(this.userRoleModel);
    this.authFacade
      .getAllRealmRoles()
      .pipe(map(roles => roles || []))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(roles => (this.keycloakRealmRoles = roles));
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { centered: true, scrollable: true });
  }

  close(confirmed?: boolean): void {
    if (confirmed !== undefined) {
      this.updateUser(confirmed);
      this.modalService.dismissAll();
    }
    this.closeModal.emit();
  }

  updateUser(confirmed: boolean): void {
    if (confirmed) {
      // Only the roles offered as checkboxes are changed; all other roles (e.g. admin, Keycloak defaults) stay untouched
      const managedRoles = this.userRoleFields.map(field => String(field.key));
      const currentManagedRoles = (this.currentUser().roles ?? []).filter(role =>
        managedRoles.includes(role.name.toLowerCase())
      );
      const selectedRoles = managedRoles.filter(role => this.userRoleForm.value[role] === true);

      const rolesToUnassign = currentManagedRoles.filter(role => !selectedRoles.includes(role.name.toLowerCase()));

      const rolesToAdd = selectedRoles
        .filter(roleName => !currentManagedRoles.some(role => role.name.toLowerCase() === roleName))
        .map(roleName => this.getRoleByName(roleName));

      const currentUser = this.currentUser();
      if (currentUser?.id) {
        this.authFacade.updateUserRole(currentUser.id, rolesToAdd, rolesToUnassign);
      }
    }
  }

  private getRoleByName(roleName: string): KeycloakRealmRoleData {
    return this.keycloakRealmRoles.find(role => role.name === roleName) || { id: '', name: roleName, description: '' };
  }

  getCurrentUserName(): string {
    const currentUser = this.currentUser();
    return currentUser
      ? currentUser.firstName && currentUser.lastName
        ? `${currentUser.firstName} ${currentUser.lastName}`
        : `${currentUser.username}`
      : '';
  }
}
