import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { combineLatest, map, ReplaySubject } from 'rxjs';
import { AccountFacade } from '../../../../../../core/facades/account.facade';
import { RacesFacade } from '../../../../../../core/facades/races.facade';
import { Language } from '../../../../../../models/configurations/configurations.model';
import { Race } from '../../../../../../models/races/races.model';
import { Result } from '../../../../../../models/results/results.model';
import { PageSectionTitleComponent } from '../../../../general/page-section/page-section-title/page-section-title.component';
import { ResultsOverviewSelectBoxComponent } from './results-overview-select-box/results-overview-select-box.component';

@Component({
  selector: 'app-results-overview-general-information',
  standalone: true,
  styleUrls: ['./results-overview-general-information.component.scss'],
  templateUrl: './results-overview-general-information.component.html',
  imports: [CommonModule, TranslateModule, PageSectionTitleComponent, ResultsOverviewSelectBoxComponent],
})
export class ResultsOverviewGeneralInformationComponent implements OnInit {
  @Input({ required: true }) results!: Result[] | null;
  @Output() readonly selectedRace = new EventEmitter<Race>();

  race!: Race;
  races: Race[] = [];
  selectedRaceDescription!: string;

  private readonly displayedRace$ = new ReplaySubject<Race>(1);

  constructor(
    private destroyRef: DestroyRef,
    private racesFacade: RacesFacade,
    private accountFacade: AccountFacade
  ) {}

  ngOnInit(): void {
    this.racesFacade.races$
      .pipe(
        map((races: Race[]) => {
          return [...races].sort((a, b) => b.year - a.year).filter((race: Race) => race.status === 'FINISHED');
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(races => {
        if (races?.length > 0) {
          this.races = races;
          this.race = races[0];
          this.selectedRace.emit(this.race);
          this.displayedRace$.next(this.race);
        }
      });

    // Recompute the description on race selection and on every language switch
    combineLatest([this.displayedRace$, this.accountFacade.getSelectedLanguage()])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([race, language]) => this.getDescription(race, language));
  }

  getDescription(race: Race, language: Language | null | undefined) {
    if (!language || !race) {
      this.selectedRaceDescription = '';
    } else {
      this.selectedRaceDescription =
        language.id === 'de_DE' ? (race.description_de ?? '') : (race.description_en ?? '');
    }
  }

  selectRace(raceId: string): void {
    this.race = this.races.find(race => race.id === raceId) ?? this.races[0];
    this.selectedRace.emit(this.race);
    this.displayedRace$.next(this.race);
  }
}
