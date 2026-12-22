import {
  Component,
  DestroyRef,
  OnInit,
  TemplateRef,
  ChangeDetectionStrategy,
  output,
  input,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { Team } from '../../../../../../../models/teams/teams.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { AddTeamSelectBoxComponent } from './add-team-select-box/add-team-select-box.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-add-team',
  templateUrl: './add-team.component.html',
  styleUrls: ['./add-team.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslatePipe,
    TranslateHtmlPipe,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    AddTeamSelectBoxComponent,
  ],
})
export class AddTeamComponent implements OnInit {
  private modalService = inject(NgbModal);
  private racesFacade = inject(RacesFacade);
  private teamsFacade = inject(TeamsFacade);
  private destroyRef = inject(DestroyRef);

  readonly currentRace = input.required<RaceObject>();
  readonly closeComponent = output<void>();

  teams!: Team[];
  selectedTeam?: Team;
  selectedTeamId?: string;

  constructor() {
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.teamsFacade.teams$
      .pipe(
        map(teams => [...teams].sort((a, b) => a.name.localeCompare(b.name))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((teams: Team[]) => {
        this.teams = teams;
        // keep the choice shown in the select box, which only preselects the first team on its creation
        this.selectedTeam = teams.find(team => team.id === this.selectedTeamId) ?? teams[0];
        this.selectedTeamId = this.selectedTeam?.id;
      });
  }

  selectTeam(teamId: string): void {
    this.selectedTeamId = teamId;
    this.selectedTeam = this.teams.find(team => team.id === teamId)!;
  }

  submit(): void {
    if (this.selectedTeam) {
      // update the team to mark it as registered
      this.racesFacade.addTeamToRace({ ...this.selectedTeam, registered: 'true' }, this.currentRace().id);
    }
    this.close();
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { centered: true, scrollable: true });
  }

  close(): void {
    this.closeComponent.emit();
  }

  closeModal(confirmed: boolean): void {
    if (confirmed) {
      this.submit();
    }
    this.modalService.dismissAll();
  }
}
