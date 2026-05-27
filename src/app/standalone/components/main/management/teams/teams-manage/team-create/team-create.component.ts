import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, inject, Output, TemplateRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { TeamModel } from '../../../../../../../models/formly/teams/teams-formly.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { TeamConfirmationDialogComponent } from '../team-confirmation-dialog/team-confirmation-dialog.component';

@Component({
  selector: 'app-create-team',
  templateUrl: './team-create.component.html',
  styleUrls: ['./team-create.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Default,
  imports: [
    ConfirmDialogComponent,
    CommonModule,
    ReactiveFormsModule,
    FormlyModule,
    TranslateModule,
    PageSectionTitleComponent,
    TeamConfirmationDialogComponent,
  ],
})
export class TeamCreateComponent {
  @Output() terminated = new EventEmitter<void>();

  teamForm: FormGroup;
  teamModel: TeamModel;
  teamFields!: Array<FormlyFieldConfig>;

  constructor(
    private modalService: NgbModal,
    private teamsFacade: TeamsFacade
  ) {
    this.teamModel = new TeamModel(inject(TranslateService));
    this.teamForm = new FormGroup({});
    this.teamFields = this.teamModel.getFormFields();
  }

  submit() {
    this.teamsFacade.createTeam(this.teamModel.toTeam());
    this.terminated.emit();
  }

  open(content: TemplateRef<unknown>): void {
    if (this.teamForm.invalid) {
      this.teamForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true });
  }

  close(): void {
    this.terminated.emit();
  }

  closeModal(confirmed: boolean): void {
    if (confirmed) {
      this.submit();
    }
    this.modalService.dismissAll();
  }
}
