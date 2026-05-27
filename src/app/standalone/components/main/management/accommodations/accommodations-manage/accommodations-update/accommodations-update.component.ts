import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  TemplateRef,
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
  selector: 'app-update-accommodations',
  templateUrl: './accommodations-update.component.html',
  styleUrls: ['./accommodations-update.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormlyModule,
    TranslateModule,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    AccommodationsConfirmationDialogComponent,
  ],
})
export class AccommodationsUpdateComponent implements OnInit {
  @Input() accommodation!: Accommodations;
  @Output() closeSlot = new EventEmitter<void>();

  accommodationForm: FormGroup;
  accommodationFormlyModel: AccommodationFormlyModel;
  accommodationFormFields!: Array<FormlyFieldConfig>;
  imageNameList: Array<string> = new Array<string>();

  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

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
        this.cdr.markForCheck();
      });
  }

  private initializeForm(): void {
    this.accommodationFormlyModel.fullFillModel(this.imageNameList, this.accommodation);
    this.accommodationFormFields = this.accommodationFormlyModel.getFormFields();
    this.accommodationForm.patchValue(this.accommodationFormlyModel);
  }

  updateAccommodation(): void {
    if (this.accommodation) {
      this.accommodationsFacade.updateAccommodation(this.accommodationFormlyModel.toAccommodation() as Accommodations);
    }
    this.close();
  }

  open(content: TemplateRef<unknown>): void {
    if (this.accommodationForm.invalid) {
      this.accommodationForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true });
  }

  close(): void {
    this.closeSlot.emit();
  }

  closeModal(confirmed: boolean): void {
    if (confirmed) {
      this.updateAccommodation();
    }
    this.modalService.dismissAll();
  }
}
