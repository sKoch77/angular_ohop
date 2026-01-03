import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MembersFormlyModel } from '../../../../models/formly/registrations/members-formly.model';
import { RaceRegistration } from '../../../../models/race-registrations/race-registrations.model';
import { RacesFacade } from '../../../../core/facades/races.facade';
import { ConfirmDialogNewComponent } from '../confirm-dialog/confirm-dialog-new.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-team-member-list',
  standalone: true,
  templateUrl: './team-member-list.component.html',
  imports: [ConfirmDialogNewComponent, CommonModule, FormsModule, ReactiveFormsModule, FormlyModule, TranslateModule],
})
export class TeamMemberListComponent implements OnInit {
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
