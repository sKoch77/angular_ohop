import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { map } from 'rxjs';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { Team } from '../../../../../../../models/teams/teams.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { AddTeamSelectBoxComponent } from './add-team-select-box/add-team-select-box.component';

@Component({
  selector: 'app-add-team',
  standalone: true,
  templateUrl: './add-team.component.html',
  styleUrls: ['./add-team.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    AddTeamSelectBoxComponent,
  ],
})
export class AddTeamComponent implements OnInit {
  @Input() currentRace!: RaceObject;
  @Output() closeComponent = new EventEmitter<void>();

  teams!: Team[];
  selectedTeam?: Team;
  selectedTeamId?: string;

  constructor(
    private modalService: NgbModal,
    private racesFacade: RacesFacade,
    private teamsFacade: TeamsFacade,
    private destroyRef: DestroyRef
  ) {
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
      this.racesFacade.addTeamToRace({ ...this.selectedTeam, registered: 'true' }, this.currentRace.id);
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
