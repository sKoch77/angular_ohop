import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { getConfiguration } from '../../store/core/configuration';
import { CoreState } from '../../store/core/core-store';
import { AccountFacade } from '../../core/facades/account.facade';

@Component({
  selector: 'app-header',
  templateUrl: './header-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderPageComponent implements OnInit {
  instagram_url: string = '';
  youtube_url: string = '';
  active = 1;

  constructor(
    private store: Store<CoreState>,
    private accountFacade: AccountFacade
  ) {}

  ngOnInit(): void {
    this.store.pipe(select(getConfiguration)).subscribe(configuration => {
      this.instagram_url = configuration.instagram_url;
      this.youtube_url = configuration.youtube_url;
    });
  }
}
