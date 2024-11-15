import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { AuthFacade } from '../../../core/facades/auth.facade';
import { AccountFacade } from '../../../core/facades/account.facade';
import { filter, Observable } from 'rxjs';
import { User } from '../../../models/users/users.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
  user$: Observable<User> | undefined;

  constructor(
    private oauthService: OAuthService,
    private authFacade: AuthFacade,
    private accountFacade: AccountFacade
  ) {}

  ngOnInit(): void {
    this.user$ = this.accountFacade.user$.pipe(filter((user): user is User => user !== undefined));
  }

  loginSSO(): void {
    this.authFacade.loginUser();
  }

  logout(): void {
    this.oauthService.logOut();
  }
}
