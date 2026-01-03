import { Component, EventEmitter, Output, OnInit, DestroyRef, inject, model, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Team } from '../../../../../../../models/teams/teams.model';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Articles } from '../../../../../../../models/articles/articles.model';
import { ArticlesFacade } from '../../../../../../../core/facades/articles.facade';
import { RaceObject } from '../../../../../../../models/races/races.interface';

@Component({
  selector: 'app-add-team',
  standalone: true,
  templateUrl: './add-team.component.html',
  imports: [CommonModule, MatFormFieldModule, MatCheckboxModule, MatSelectModule, FormsModule, TranslateModule],
})
export class AddTeamComponent implements OnInit {
  @Input() currentRace!: RaceObject;
  @Input() attendees!: number;
  @Output() closeComponent = new EventEmitter<void>();
  readonly checked = model(false);
  private destroyRef = inject(DestroyRef);
  teams!: Team[];
  selectedTeamId!: string;

  constructor(
    private articlesFacade: ArticlesFacade,
    private racesFacade: RacesFacade,
    private teamsFacade: TeamsFacade,
    private translateService: TranslateService
  ) {
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.teamsFacade.teams$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((teams: Team[]) => {
      this.teams = teams.filter(team => team.registered !== 'true');
      this.attendees = teams.filter(team => team.registered === 'true').length;
    });
  }

  close(): void {
    this.closeComponent.emit();
  }

  selectTeam(data: MatSelectChange): void {
    this.selectedTeamId = data.value;
  }

  submit(): void {
    if (this.selectedTeamId) {
      const foundTeam = this.teams.find(team => team.id === this.selectedTeamId);
      if (foundTeam) {
        const article = {
          headline_en: this.getTranslation(
            'races.add-team.checkbox.article.headline',
            { number: this.attendees + 1, year: this.currentRace.year } as unknown as Record<string, undefined>,
            'en_US'
          ),
          headline_de: this.getTranslation(
            'races.add-team.checkbox.article.headline',
            { number: this.attendees + 1, year: this.currentRace.year } as unknown as Record<string, undefined>,
            'de_DE'
          ),
          description_en: this.getTranslation(
            'races.add-team.checkbox.article.description',
            { teamName: foundTeam.name, year: this.currentRace.year } as unknown as Record<string, undefined>,
            'en_US'
          ),
          description_de: this.getTranslation(
            'races.add-team.checkbox.article.description',
            { teamName: foundTeam.name, year: this.currentRace.year } as unknown as Record<string, undefined>,
            'de_DE'
          ),
        } as Articles;
        // update the team to mark it as registered
        this.racesFacade.addTeamToRace({ ...foundTeam, registered: 'true' }, this.currentRace.id);
        // create the article with the team information
        if (this.checked()) {
          this.articlesFacade.createArticle(article);
        }
      }
    }
    this.close();
  }

  getTranslation(key: string, params: Record<string, undefined>, locale: string): string {
    const currentLang = this.translateService.currentLang;
    this.translateService.use(locale);
    const translatedText = this.translateService.instant(key, params);
    this.translateService.use(currentLang); // Restore the original language
    return translatedText;
  }
}
