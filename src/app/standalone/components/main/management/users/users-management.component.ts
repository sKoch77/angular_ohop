import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { KeycloakUser } from '../../../../../models/keycloak/keycloak-user.interface';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { UserListComponent } from './user-list/user-list.component';

@Component({
  selector: 'app-users-management',
  templateUrl: './users-management.component.html',
  styleUrls: ['./users-management.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule, UserListComponent, PageHeaderComponent, PageSectionComponent],
})
export class UsersManagementComponent implements OnInit {
  users$!: Observable<KeycloakUser[]>;

  constructor(private authFacade: AuthFacade) {
    this.authFacade.loadKeycloakUsers();
  }

  ngOnInit(): void {
    this.users$ = this.authFacade.getAllUsers();
  }
}
