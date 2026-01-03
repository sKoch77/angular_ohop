import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Team } from '../../../../../../../../models/teams/teams.model';
import { RaceObject } from '../../../../../../../../models/races/races.interface';
import { Result } from '../../../../../../../../models/results/results.model';
import { RacesFacade } from '../../../../../../../../core/facades/races.facade';

@Component({
  selector: 'app-race-unassign-team',
  standalone: true,
  templateUrl: './unassign-team.component.html',
  imports: [TranslateModule],
})
export class UnassignTeamComponent {
  @Input() currentRace!: RaceObject;
  @Input() currentResult!: Result;
  @Input() team!: Team;
  @Output() closeModal = new EventEmitter<void>();

  constructor(private racesFacade: RacesFacade) {}

  closeUnassignModal(): void {
    this.closeModal.emit();
  }

  unassignTeam(): void {
    if (this.currentResult.id) {
      this.racesFacade.removeTeamFromRace(this.team, this.currentResult.id, this.currentRace.id);
    }
    this.closeUnassignModal();
  }
}
