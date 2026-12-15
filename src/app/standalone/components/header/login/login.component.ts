import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { Observable } from 'rxjs';

import { TranslatePipe } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../../models/users/users.model';
import { AuthFacade } from '../../../../core/facades/auth.facade';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslatePipe],
})
export class LoginComponent implements OnInit {
  private authFacade = inject(AuthFacade);

  user$!: Observable<User | undefined>;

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
