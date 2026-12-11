import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RulesComponent } from './rules/rules.component';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TenderComponent } from './tender/tender.component';
import { JourneyComponent } from './journey/journey.component';
import { RaceRegistrationComponent } from './registration/race-registration.component';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { CommonModule } from '@angular/common';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';

@Component({
  selector: 'app-race-organizational',
  standalone: true,
  styleUrls: ['./organizational.component.scss'],
  templateUrl: './organizational.component.html',
  imports: [
    CommonModule,
    TranslateModule,
    JourneyComponent,
    RaceRegistrationComponent,
    RulesComponent,
    TenderComponent,
    PageHeaderComponent,
    PageSectionComponent,
  ],
})
export class OrganizationalComponent implements OnInit {
  userId!: string;

  private destroyRef = inject(DestroyRef);

  constructor(
    private authFacade: AuthFacade,
    private racesFacade: RacesFacade,
    private teamsFacade: TeamsFacade
  ) {
    this.teamsFacade.loadTeams();
  }

  ngOnInit() {
    this.authFacade.user$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(user => {
      this.userId = user?.id || '';
      if (this.userId) {
        this.racesFacade.loadRaceRegistration(this.userId);
      }
    });
  }
}
