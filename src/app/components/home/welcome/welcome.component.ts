import { Component, OnInit } from '@angular/core';
import { AccountFacade } from '../../../core/facades/account.facade';
import { Observable } from 'rxjs';
import { User } from '../../../models/users/users.model';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.component.html',
})
export class WelcomeComponent implements OnInit {
  user$!: Observable<User | undefined>;

  constructor(private accountFacade: AccountFacade) {}

  ngOnInit(): void {
    //this.accountFacade.loginUser();
    this.user$ = this.accountFacade.user$;
  }
}
