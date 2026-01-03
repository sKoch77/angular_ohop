import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';
import { KeycloakUser } from '../../../../../../models/keycloak/keycloak-user.interface';

@Component({
  selector: 'app-user-delete',
  standalone: true,
  templateUrl: './user-delete.component.html',
  imports: [CommonModule, TranslateModule],
})
export class UserDeleteComponent {
  @Input() currentUser!: KeycloakUser;
  @Output() closeModal = new EventEmitter<void>();

  constructor(private authFacade: AuthFacade) {}

  getCurrentUserName(): string {
    return this.currentUser
      ? this.currentUser.firstName && this.currentUser.lastName
        ? `${this.currentUser.firstName} ${this.currentUser.lastName}`
        : `${this.currentUser.username}`
      : '';
  }

  closeDeleteModal(): void {
    this.closeModal.emit();
  }

  deleteUser(): void {
    if (this.currentUser?.id) {
      this.authFacade.deleteUser(this.currentUser.id);
    }
    this.closeDeleteModal();
  }
}
