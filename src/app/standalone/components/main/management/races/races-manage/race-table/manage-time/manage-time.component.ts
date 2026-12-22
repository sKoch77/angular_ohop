import { ChangeDetectionStrategy, Component, inject, input, OnInit, output, TemplateRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ResultFacade } from '../../../../../../../../core/facades/result.facade';
import { Result } from '../../../../../../../../models/results/results.model';
import { ConfirmDialogComponent } from '../../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../../general/page-section/page-section-title/page-section-title.component';
import { TranslateHtmlPipe } from '../../../../../../general/translate-html/translate-html.pipe';

class RaceTimeFormlyModel {
  time!: string;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService = inject(TranslateService);

  fullFillModel(time: string): void {
    this.time = time ? time : '';
  }

  getFormFields() {
    return [
      {
        key: 'time',
        type: 'input',
        props: {
          placeholder: 'hh:mm:ss',
          required: true,
          pattern: '^\\d{2}:[0-5]\\d:[0-5]\\d$',
          type: 'text',
          label: this.getTranslation('general.time'),
        },
        validation: {
          messages: {
            required: this.getTranslation('races.management.component.time.validation.required'),
            pattern: this.getTranslation('races.management.component.time.validation.pattern'),
          },
        },
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }
}

@Component({
  selector: 'app-race-manage-time',
  templateUrl: './manage-time.component.html',
  styleUrls: ['./manage-time.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ReactiveFormsModule,
    FormlyModule,
    TranslatePipe,
    TranslateHtmlPipe,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
  ],
})
export class ManageTimeComponent implements OnInit {
  private resultFacade = inject(ResultFacade);
  private modalService = inject(NgbModal);

  readonly result = input.required<Result>();
  readonly closeModal = output<void>();

  timeForm: FormGroup;
  timeFormlyModel: RaceTimeFormlyModel;
  timeFormFields!: Array<FormlyFieldConfig>;
  teamName!: string;
  currentResult!: Result;
  time!: string;

  constructor() {
    this.timeForm = new FormGroup({});
    this.timeFormlyModel = new RaceTimeFormlyModel();
  }

  ngOnInit(): void {
    this.currentResult = this.result();
    this.time = this.currentResult.time;
    this.teamName = this.currentResult.teamName;
    this.initializeForm();
  }

  private initializeForm(): void {
    this.timeFormlyModel.fullFillModel(this.time);
    this.timeFormFields = this.timeFormlyModel.getFormFields();
    this.timeForm.patchValue(this.timeFormlyModel);
  }

  open(content: TemplateRef<unknown>): void {
    if (this.timeForm.invalid) {
      this.timeForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true });
  }

  closeTimeSlot(): void {
    this.closeModal.emit();
  }

  changeTime(confirm: boolean): void {
    if (confirm) {
      this.resultFacade.setResult({ ...this.currentResult, time: this.timeForm.get('time')?.value });
      this.closeTimeSlot();
    }
    this.modalService.dismissAll();
  }
}
