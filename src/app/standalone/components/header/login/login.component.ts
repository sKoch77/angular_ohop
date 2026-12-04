import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';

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
}
