import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../../core/facades/races.facade';
import { RaceRegistrationsFormlyModel } from '../../../../../../../../models/formly/registrations/race-registrations-formly.model';
import { ConfirmDialogNewComponent } from '../../../../../../general/confirm-dialog/confirm-dialog-new.component';
import { PageSectionTitleComponent } from '../../../../../../general/page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-race-registration-form',
  standalone: true,
  templateUrl: './race-registration-form.component.html',
  styleUrls: ['./race-registration-form.component.scss'],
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
export class RaceRegistrationFormComponent {
  @Input({ required: true }) userId!: string | undefined;
  @Output() readonly closeSlot = new EventEmitter<void>();

  raceRegistrationForm: FormGroup = new FormGroup({});
  raceRegistrationFormlyModel!: RaceRegistrationsFormlyModel;
  raceRegistrationFormFields!: Array<FormlyFieldConfig>;

  constructor(
    private modalService: NgbModal,
    private racesFacade: RacesFacade,
    private translateService: TranslateService
  ) {
    this.raceRegistrationFormlyModel = new RaceRegistrationsFormlyModel(this.translateService);
    this.raceRegistrationForm = new FormGroup({});
    this.raceRegistrationFormFields = this.raceRegistrationFormlyModel.getFormFields();
  }

  close(): void {
    this.closeSlot.emit();
  }

  submitResult() {
    console.log('FORM: ', this.raceRegistrationForm.value);
    if (this.raceRegistrationForm.valid) {
      const registration = this.raceRegistrationFormlyModel.toRaceRegistration();
      registration.userId = this.userId;
      this.racesFacade.registerTeam(registration);
    }
  }

  openModal(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { size: 'sm', centered: true });
  }

  closeModal(confirmed: boolean): void {
    if (confirmed) {
      this.submitResult();
      this.close();
    }
    this.modalService.dismissAll();
  }
}
