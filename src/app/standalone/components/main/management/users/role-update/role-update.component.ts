import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';
import { map } from 'rxjs';
import { KeycloakUser } from '../../../../../../models/keycloak/keycloak-user.interface';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KeycloakRealmRoleData } from '../../../../../../models/keycloak/keycloak-realm-role.model';

@Component({
  selector: 'app-user-role-update',
  standalone: true,
  templateUrl: './role-update.component.html',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCheckboxModule, TranslateModule],
})
export class RoleUpdateComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  @Input() currentUser!: KeycloakUser;
  keycloakRealmRoles!: KeycloakRealmRoleData[];
  roleForm!: FormGroup;
  @Output() closeModal = new EventEmitter<void>();

  constructor(private authFacade: AuthFacade) {
    this.authFacade
      .getAllRealmRoles()
      .pipe(map(roles => roles || []))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(roles => (this.keycloakRealmRoles = roles));
  }

  ngOnInit(): void {
    const formControls: { [key: string]: FormControl } = {};

    this.keycloakRealmRoles.forEach(role => {
      formControls[role.id] = new FormControl(this.hasRole(role.id));
    });

    this.roleForm = new FormGroup(formControls);
  }

  getCurrentUserName(): string {
    return this.currentUser
      ? this.currentUser.firstName && this.currentUser.lastName
        ? `${this.currentUser.firstName} ${this.currentUser.lastName}`
        : `${this.currentUser.username}`
      : '';
  }

  hasRole(roleId: string): boolean {
    return this.currentUser?.roles?.some(r => r.id === roleId) || false;
  }

  private getRole(roleId: string): KeycloakRealmRoleData {
    return this.keycloakRealmRoles.find(role => role.id === roleId) || { id: roleId, name: '', description: '' };
  }

  closeUpdateModal(): void {
    this.closeModal.emit();
  }

  updateUser(): void {
    const selectedRoleIds = Object.keys(this.roleForm.value).filter(roleId => this.roleForm.value[roleId] === true);

    const rolesToUnassign = this.currentUser.roles?.filter(role => !selectedRoleIds.includes(role.id)) || [];

    const rolesToAdd = selectedRoleIds
      .filter(role => !this.currentUser.roles?.map(role => role.id).includes(role))
      .map(roleId => this.getRole(roleId));

    if (this.currentUser?.id) {
      this.authFacade.updateUserRole(this.currentUser.id, rolesToAdd, rolesToUnassign);
    }
    this.closeUpdateModal();
  }
}
