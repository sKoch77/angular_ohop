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
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TeamModel } from '../../../../../../../models/formly/teams/teams-formly.model';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { CommonModule } from '@angular/common';
import { Team } from '../../../../../../../models/teams/teams.model';
import { ConfirmDialogNewComponent } from '../../../../../general/confirm-dialog/confirm-dialog-new.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-create-team',
  templateUrl: './team-create.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Default,
  imports: [ConfirmDialogNewComponent, CommonModule, ReactiveFormsModule, FormlyModule, TranslateModule],
})
export class TeamCreateComponent implements OnInit {
  @Input() isModal: boolean = false;
  @Input() team!: Team;
  @Output() terminated = new EventEmitter<boolean>();
  @Output() closeModal = new EventEmitter<void>();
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

  ngOnInit(): void {
    if (this.team) {
      this.teamModel.fullFillModel(this.team);
      this.teamForm.patchValue(this.teamModel);
    }
  }

  closeCreationModal(): void {
    this.closeModal.emit();
  }

  createTeam(): void {
    if (this.team) {
      this.teamsFacade.createTeam(this.teamModel.toTeam());
    }
    this.closeCreationModal();
  }

  submit(confirmed: boolean) {
    if (confirmed) {
      this.teamsFacade.createTeam(this.teamModel.toTeam());
      this.teamForm.reset();
      this.terminated.emit(true);
    }
    this.modalService.dismissAll();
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
}
