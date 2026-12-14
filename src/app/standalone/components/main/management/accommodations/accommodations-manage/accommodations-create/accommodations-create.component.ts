import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  OnInit,
  Output,
  TemplateRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccommodationsFacade } from '../../../../../../../core/facades/accommodations.facade';
import { AccountFacade } from '../../../../../../../core/facades/account.facade';
import { Accommodations } from '../../../../../../../models/accommodations/accommodations.model';
import { AccommodationFormlyModel } from '../../../../../../../models/formly/accommodations/accommodations-formly.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { AccommodationsConfirmationDialogComponent } from '../accommodations-confirmation-dialog/accommodations-confirmation-dialog.component';

@Component({
  selector: 'app-accommodations-create',
  templateUrl: './accommodations-create.component.html',
  styleUrls: ['./accommodations-create.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ConfirmDialogComponent,
    ReactiveFormsModule,
    FormlyModule,
    TranslateModule,
    PageSectionTitleComponent,
    AccommodationsConfirmationDialogComponent,
  ],
})
export class AccommodationsCreateComponent implements OnInit {
  @Output() terminated = new EventEmitter<void>();
  accommodationForm: FormGroup;
  accommodationFormlyModel: AccommodationFormlyModel;
  accommodationFormFields!: Array<FormlyFieldConfig>;
  imageNameList: Array<string> = new Array<string>();

  private destroyRef = inject(DestroyRef);

  constructor(
    private accommodationsFacade: AccommodationsFacade,
    private accountFacade: AccountFacade,
    private modalService: NgbModal
  ) {
    this.accommodationFormlyModel = new AccommodationFormlyModel(inject(TranslateService));
    this.accommodationForm = new FormGroup({});
  }

  ngOnInit(): void {
    this.accountFacade
      .getAccommodationsPictures()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(list => {
        if (list) {
          this.imageNameList = [];
          for (let i = 0; i < Object.keys(list).length; i++) {
            this.imageNameList.push(list[i]);
          }
        }
        this.initializeForm();
      });
  }

  private initializeForm(): void {
    this.accommodationFormlyModel.fullFillModel(this.imageNameList);
    this.accommodationFormFields = this.accommodationFormlyModel.getFormFields();
  }

  submit() {
    this.accommodationsFacade.createAccommodation(this.accommodationFormlyModel.toAccommodation() as Accommodations);
    this.terminated.emit();
  }

  open(content: TemplateRef<unknown>): void {
    // Mark all fields as touched to show validation errors if form is invalid
    if (this.accommodationForm.invalid) {
      this.accommodationForm.markAllAsTouched();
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
