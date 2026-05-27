import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  TemplateRef,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { TeamModel } from '../../../../../../../models/formly/teams/teams-formly.model';
import { Team } from '../../../../../../../models/teams/teams.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { TeamConfirmationDialogComponent } from '../team-confirmation-dialog/team-confirmation-dialog.component';

@Component({
  selector: 'app-update-team',
  templateUrl: './team-update.component.html',
  styleUrls: ['./team-update.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormlyModule,
    TranslateModule,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    TeamConfirmationDialogComponent,
  ],
})
export class TeamUpdateComponent implements OnInit {
  @Input() team!: Team;
  @Output() closeSlot = new EventEmitter<void>();

  teamForm: FormGroup;
  teamModel: TeamModel;
  teamFields!: Array<FormlyFieldConfig>;

  constructor(
    private teamsFacade: TeamsFacade,
    private modalService: NgbModal
  ) {
    this.teamModel = new TeamModel(inject(TranslateService));
    this.teamForm = new FormGroup({});
    this.teamFields = this.teamModel.getFormFields();
  }

  ngOnInit(): void {
    this.teamModel.fullFillModel(this.team);
    this.teamForm.patchValue(this.teamModel);
  }

  updateTeam(): void {
    if (this.team) {
      this.teamsFacade.updateTeam(this.teamModel.toTeam());
    }
    this.close();
  }

  open(content: TemplateRef<unknown>): void {
    if (this.teamForm.invalid) {
      this.teamForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true });
  }

  close(): void {
    this.closeSlot.emit();
  }

  closeModal(confirmed: boolean): void {
    if (confirmed) {
      this.updateTeam();
    }
    this.modalService.dismissAll();
  }
}
