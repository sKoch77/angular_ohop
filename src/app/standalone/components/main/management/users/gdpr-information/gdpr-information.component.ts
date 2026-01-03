import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';
import { KeycloakUser } from '../../../../../../models/keycloak/keycloak-user.interface';

@Component({
  selector: 'app-gdpr-information',
  standalone: true,
  templateUrl: './gdpr-information.component.html',
  imports: [CommonModule, TranslateModule],
})
export class GdprInformationComponent {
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

  closeUpdateModal(): void {
    this.closeModal.emit();
  }

  sendEmail(): void {
    if (this.currentUser?.email) {
      this.authFacade.sendGDPREmail(this.currentUser);
    }
    this.closeUpdateModal();
  }
}
