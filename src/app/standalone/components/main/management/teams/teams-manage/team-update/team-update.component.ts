import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TeamModel } from '../../../../../../../models/formly/teams/teams-formly.model';
import { Team } from '../../../../../../../models/teams/teams.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonModule } from '@angular/common';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';

@Component({
  selector: 'app-update-team',
  templateUrl: './team-update.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule, MatFormFieldModule, TranslateModule],
})
export class TeamUpdateComponent implements OnInit {
  @Input() team!: Team;
  @Output() closeModal = new EventEmitter<void>();

  teamForm: FormGroup;
  teamModel: TeamModel;
  teamFields!: Array<FormlyFieldConfig>;

  constructor(private teamsFacade: TeamsFacade) {
    this.teamModel = new TeamModel(inject(TranslateService));
    this.teamForm = new FormGroup({});
    this.teamFields = this.teamModel.getFormFields();
  }

  ngOnInit(): void {
    this.teamModel.fullFillModel(this.team);
    this.teamForm.patchValue(this.teamModel);
  }

  closeUpdateModal(): void {
    this.closeModal.emit();
  }

  updateTeam(): void {
    if (this.team) {
      this.teamsFacade.updateTeam(this.teamModel.toTeam());
    }
    this.closeUpdateModal();
  }
}
