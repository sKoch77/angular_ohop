import { Component, DestroyRef, EventEmitter, inject, OnInit, Output, TemplateRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { AccommodationFormlyModel } from '../../../../../../../models/formly/accommodations/accommodations-formly.model';
import { AccommodationsFacade } from '../../../../../../../core/facades/accommodations.facade';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Accommodations } from '../../../../../../../models/accommodations/accommodations.model';
import { AccountFacade } from '../../../../../../../core/facades/account.facade';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmDialogNewComponent } from '../../../../../general/confirm-dialog/confirm-dialog-new.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-accommodations-create',
  standalone: true,
  templateUrl: './accommodations-create.component.html',
  imports: [ConfirmDialogNewComponent, CommonModule, ReactiveFormsModule, FormlyModule, TranslateModule],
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
    this.accountFacade.imageNameList$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(list => {
      if (list) {
        for (let i = 0; i < Object.keys(list).length; i++) {
          this.imageNameList.push(list[i]);
        }
      }
    });
    this.initializeForm();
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
