import { Component, DestroyRef, inject, OnInit, TemplateRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ResultFacade } from '../../../../../core/facades/result.facade';
import { map, Observable } from 'rxjs';
import { Result } from '../../../../../models/results/results.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { Language } from '../../../../../models/configurations/configurations.model';
import { PicturesComponent } from '../../../general/pictures/pictures.component';
import { ConfigurationsFacade } from '../../../../../core/facades/configurations.facade';
import { Race } from '../../../../../models/races/races.model';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { User } from '../../../../../models/users/users.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RacePublishComponent } from '../../management/races/races-manage/race-publish/race-publish.component';

@Component({
  selector: 'app-race-results',
  standalone: true,
  styleUrls: ['./results-overview.component.scss'],
  templateUrl: './results-overview.component.html',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, PicturesComponent, RacePublishComponent],
})
export class ResultsOverviewComponent implements OnInit {
  selectedLanguage$!: Observable<Language>;
  races!: Race[];
  selectedIndex!: number;
  results!: Result[];
  private destroyRef = inject(DestroyRef);
  imageNameList!: Array<string>;
  private baseURL: string = '';
  user$!: Observable<User | undefined>;

  constructor(
    private accountFacade: AccountFacade,
    private authFacade: AuthFacade,
    private configurationsFacade: ConfigurationsFacade,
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
    this.racesFacade.races$
      .pipe(
        map((races: Race[]) => {
          return races.sort((a, b) => b.year - a.year).filter((race: Race) => race.status === 'FINISHED');
        })
      )
      .subscribe(races => {
        if (races?.length > 0) {
          this.races = races;
          const selectedRaceId = this.races[0].id;
          this.resultFacade.loadResultsOfRace(selectedRaceId);
          this.resultFacade
            .results$(selectedRaceId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(results => {
              this.results = results;
            });
          this.selectedIndex = this.races.findIndex((race: Race) => race.id === selectedRaceId);
        }
      });
    this.accountFacade.imageNameList$
      .pipe(
        map(list => (list ? Object.values(list) : [])),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(imageNameList => {
        this.imageNameList = imageNameList ?? [];
      });
    this.configurationsFacade.baseURL$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(baseURL => {
      this.baseURL = baseURL ? baseURL.concat('/files/') : '';
    });
  }

  selectRace(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const selectedRaceId = selectElement.value;
    this.resultFacade.loadResultsOfRace(selectedRaceId);
    this.resultFacade
      .results$(selectedRaceId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(results => {
        this.results = results;
      });
    this.selectedIndex = this.races.findIndex((race: Race) => race.id === selectedRaceId);
  }

  getDescription(language: Language): string {
    return language.id === 'de_DE'
      ? (this.races[this.selectedIndex].description_de ?? '')
      : (this.races[this.selectedIndex].description_en ?? '');
  }

  hasImages(): boolean {
    const yearPrefix = this.races[this.selectedIndex].year.toString();
    return this.imageNameList.some(imageName => imageName.startsWith(yearPrefix));
  }

  getImages(): { srcUrl: string; previewUrl: string }[] {
    return this.imageNameList
      .filter(
        imageName =>
          imageName.startsWith(this.races[this.selectedIndex].year.toString()) &&
          !(imageName.endsWith('small.jpg') || imageName.endsWith('medium.jpg'))
      )
      .map(imageName => {
        const filePath = this.baseURL.concat(imageName);
        const srcUrl = filePath;
        const previewUrl = filePath.replace('.jpg', '_small.jpg');
        return { srcUrl, previewUrl };
      });
  }

  isNotMobile(): boolean {
    return window.innerWidth >= 768;
  }

  getCurrentRace(): Race {
    return this.races[this.selectedIndex];
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
  }
}
