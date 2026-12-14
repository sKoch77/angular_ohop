import { Component, DestroyRef, inject, OnInit, TemplateRef, ChangeDetectionStrategy, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthFacade } from '../../../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { RaceRegistrationsFormlyModel } from '../../../../../../../models/formly/registrations/race-registrations-formly.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { RegistrationCreateConfirmationDialogComponent } from './registration-create-confirmation-dialog/registration-create-confirmation-dialog.component';

@Component({
  selector: 'app-registration-create',
  templateUrl: './registration-create.component.html',
  styleUrls: ['./registration-create.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    RegistrationCreateConfirmationDialogComponent,
    ReactiveFormsModule,
    FormlyModule,
    TranslatePipe,
  ],
})
export class RegistrationCreateComponent implements OnInit {
  readonly terminated = output<void>();

  private destroyRef = inject(DestroyRef);
  userId!: string;
  raceRegistrationForm: FormGroup = new FormGroup({});
  raceRegistrationFormlyModel!: RaceRegistrationsFormlyModel;
  raceRegistrationFormFields!: Array<FormlyFieldConfig>;

  constructor(
    private modalService: NgbModal,
    private authFacade: AuthFacade,
    private racesFacade: RacesFacade,
    private translateService: TranslateService
  ) {
    this.raceRegistrationFormlyModel = new RaceRegistrationsFormlyModel(this.translateService);
    this.raceRegistrationForm = new FormGroup({});
    this.raceRegistrationFormFields = this.raceRegistrationFormlyModel.getFormFields(true);
  }

  ngOnInit(): void {
    this.authFacade.user$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(user => {
      this.userId = user?.id || '';
    });
  }

  submit() {
    if (this.raceRegistrationForm.valid) {
      const registration = this.raceRegistrationFormlyModel.toRaceRegistration();
      registration.userId = this.userId;
      this.racesFacade.registerTeam(registration);
    }
    this.close();
  }

  open(content: TemplateRef<unknown>): void {
    // Mark all fields as touched to show validation errors if form is invalid
    if (this.raceRegistrationForm.invalid) {
      this.raceRegistrationForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true });
  }

  close(): void {
    // TODO: The 'emit' function requires a mandatory boolean argument
    this.terminated.emit();
  }

  closeModal(confirmed: boolean): void {
    if (confirmed) {
      this.submit();
    }
    this.modalService.dismissAll();
  }
}
