import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../../core/facades/races.facade';
import { MembersFormlyModel } from '../../../../../../../../models/formly/registrations/members-formly.model';
import { RaceRegistration } from '../../../../../../../../models/race-registrations/race-registrations.model';
import { ConfirmDialogNewComponent } from '../../../../../../general/confirm-dialog/confirm-dialog-new.component';
import { PageSectionTitleComponent } from '../../../../../../general/page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-team-members-form',
  standalone: true,
  styleUrls: ['./team-members-form.component.scss'],
  templateUrl: './team-members-form.component.html',
  imports: [
    ConfirmDialogNewComponent,
    CommonModule,
    PageSectionTitleComponent,
    FormsModule,
    ReactiveFormsModule,
    FormlyModule,
    TranslateModule,
  ],
})
export class TeamMembersFormComponent implements OnInit {
  @Input() currentRaceRegistration!: RaceRegistration;
  @Input() canBeCancelled: boolean = false;
  @Output() closeSlot = new EventEmitter<void>();
  membersForm!: FormGroup;
  membersFormlyModel!: MembersFormlyModel;
  membersFormFields!: Array<FormlyFieldConfig>;

  constructor(
    private racesFacade: RacesFacade,
    private modalService: NgbModal,
    private translateService: TranslateService
  ) {}

  ngOnInit() {
    this.membersFormlyModel = new MembersFormlyModel(this.translateService, this.currentRaceRegistration.members);
    this.membersForm = new FormGroup({});
    this.membersFormFields = this.membersFormlyModel.getFormFields();
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { size: 'sm', centered: true });
  }

  updateTeamMemberList() {
    if (this.membersForm.valid) {
      this.racesFacade.updateRaceRegistration({
        ...this.currentRaceRegistration,
        members: this.membersFormlyModel.toMemberArray(),
      });
    } else {
      this.membersForm.markAllAsTouched();
    }
  }

  close(): void {
    this.closeSlot.emit();
  }

  closeModal(confirmed: boolean): void {
    if (confirmed) {
      this.updateTeamMemberList();
      this.close();
    }
    this.modalService.dismissAll();
  }
}
