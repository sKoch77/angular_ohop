import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { distinctUntilChanged, filter, Observable } from 'rxjs';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { ResultFacade } from '../../../../../core/facades/result.facade';
import { Language } from '../../../../../models/configurations/configurations.model';
import { Race } from '../../../../../models/races/races.model';
import { Result } from '../../../../../models/results/results.model';
import { User } from '../../../../../models/users/users.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { PicturesComponent } from '../../../general/pictures/pictures.component';
import { RacePublishComponent } from '../../management/races/races-manage/race-publish/race-publish.component';
import { ResultsOverviewGeneralInformationComponent } from './results-overview-general-information/results-overview-general-information.component';
import { ResultsOverviewTableComponent } from './results-overview-table/results-overview-table.component';

@Component({
  selector: 'app-race-results',
  standalone: true,
  templateUrl: './results-overview.component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    PicturesComponent,
    RacePublishComponent,
    PageHeaderComponent,
    PageSectionComponent,
    ResultsOverviewGeneralInformationComponent,
    ResultsOverviewTableComponent,
  ],
})
export class ResultsOverviewComponent implements OnInit {
  selectedLanguage$!: Observable<Language>;
  races$!: Observable<Race[]>;
  results$!: Observable<Result[]>;
  imageNameList$!: Observable<{ srcUrl: string; previewUrl: string }[]>;

  user$!: Observable<User | undefined>;
  race!: Race;

  constructor(
    private accountFacade: AccountFacade,
    private authFacade: AuthFacade,
    private modalService: NgbModal,
    private racesFacade: RacesFacade,
    private resultFacade: ResultFacade
  ) {
    this.racesFacade.loadRaces();
    this.selectedLanguage$ = this.accountFacade.getSelectedLanguage();
    this.accountFacade.loadImageNameList();
  }

  ngOnInit(): void {
    this.user$ = this.authFacade.user$;
  }

  getCurrentRaceResults(race: Race) {
    this.race = race;
    this.resultFacade.loadResultsOfRace(race.id);
    this.results$ = this.resultFacade.results$(race.id).pipe(
      filter(results => !!results),
      distinctUntilChanged()
    );
    this.imageNameList$ = this.getRaceImages$();
  }

  getRaceImages$(): Observable<{ srcUrl: string; previewUrl: string }[]> {
    return this.accountFacade.getRacePictures(this.race?.year?.toString() || '');
  }

  isNotMobile(): boolean {
    return window.innerWidth >= 768;
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
  }
}
