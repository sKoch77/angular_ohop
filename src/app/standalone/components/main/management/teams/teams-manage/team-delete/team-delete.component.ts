import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Team } from '../../../../../../../models/teams/teams.model';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';

@Component({
  selector: 'app-delete-team',
  templateUrl: './team-delete.component.html',
  standalone: true,
  imports: [CommonModule, TranslateModule],
})
export class TeamDeleteComponent {
  @Input() team!: Team;
  @Output() closeModal = new EventEmitter<void>();

  constructor(private teamsFacade: TeamsFacade) {}

  closeDeleteModal(): void {
    this.closeModal.emit();
  }

  deleteTeam(): void {
    if (this.team) {
      this.teamsFacade.deleteTeam(this.team.id);
    }
    this.closeDeleteModal();
  }
}
