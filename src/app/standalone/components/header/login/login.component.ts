import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';

import { Observable } from 'rxjs';

import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../../models/users/users.model';
import { AuthFacade } from '../../../../core/facades/auth.facade';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, TranslateModule],
})
export class LoginComponent implements OnInit {
  @Input() isMobile: boolean = false;
  user$!: Observable<User | undefined>;

  constructor(private authFacade: AuthFacade) {}

  ngOnInit(): void {
    this.authFacade.initKeycloak();
    this.user$ = this.authFacade.user$;
  }

  loginSSO(): void {
    this.authFacade.loginUser();
  }

  logout(): void {
    this.authFacade.logoutUser();
  }

  getCSSClass(): string {
    return this.isMobile ? 'btn-outline-light' : 'btn-outline-secondary';
  }
}
