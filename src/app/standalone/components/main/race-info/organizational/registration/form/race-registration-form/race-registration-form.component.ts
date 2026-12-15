import { Component, TemplateRef, ChangeDetectionStrategy, output, input, inject } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../../core/facades/races.facade';
import { RaceRegistrationsFormlyModel } from '../../../../../../../../models/formly/registrations/race-registrations-formly.model';
import { ConfirmDialogComponent } from '../../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../../general/page-section/page-section-title/page-section-title.component';

@Component({
  selector: 'app-race-registration-form',
  templateUrl: './race-registration-form.component.html',
  styleUrls: ['./race-registration-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ConfirmDialogComponent, PageSectionTitleComponent, ReactiveFormsModule, FormlyModule, TranslatePipe],
})
export class RaceRegistrationFormComponent {
  private modalService = inject(NgbModal);
  private racesFacade = inject(RacesFacade);

  readonly userId = input.required<string | undefined>();
  readonly closeSlot = output<void>();

  raceRegistrationForm: FormGroup = new FormGroup({});
  raceRegistrationFormlyModel!: RaceRegistrationsFormlyModel;
  raceRegistrationFormFields!: Array<FormlyFieldConfig>;

  constructor() {
    this.raceRegistrationFormlyModel = new RaceRegistrationsFormlyModel();
    this.raceRegistrationForm = new FormGroup({});
    this.raceRegistrationFormFields = this.raceRegistrationFormlyModel.getFormFields();
  }

  close(): void {
    this.closeSlot.emit();
  }

  submitResult() {
    if (this.raceRegistrationForm.valid) {
      const registration = this.raceRegistrationFormlyModel.toRaceRegistration();
      registration.userId = this.userId();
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
