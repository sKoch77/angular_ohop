import { CommonModule } from '@angular/common';
import {
  Component,
  ChangeDetectionStrategy,
  OnInit,
  Input,
  Output,
  EventEmitter,
  inject,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormlyModule, FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccommodationsFacade } from '../../../../../../../core/facades/accommodations.facade';
import { AccountFacade } from '../../../../../../../core/facades/account.facade';
import { Accommodations } from '../../../../../../../models/accommodations/accommodations.model';
import { AccommodationFormlyModel } from '../../../../../../../models/formly/accommodations/accommodations-formly.model';

@Component({
  selector: 'app-update-accommodations',
  templateUrl: './accommodations-update.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule, MatFormFieldModule, TranslateModule],
})
export class AccommodationsUpdateComponent implements OnInit {
  @Input() accommodation!: Accommodations;
  @Output() closeSlot = new EventEmitter<void>();

  accommodationForm: FormGroup;
  accommodationFormlyModel: AccommodationFormlyModel;
  accommodationFormFields!: Array<FormlyFieldConfig>;
  imageNameList: Array<string> = new Array<string>();

  private destroyRef = inject(DestroyRef);

  constructor(
    private accommodationsFacade: AccommodationsFacade,
    private accountFacade: AccountFacade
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
    this.accommodationFormlyModel.fullFillModel(this.imageNameList, this.accommodation);
    this.accommodationFormFields = this.accommodationFormlyModel.getFormFields();
    this.accommodationForm.patchValue(this.accommodationFormlyModel);
  }

  close(): void {
    this.closeSlot.emit();
  }

  updateAccommodation(): void {
    if (this.accommodation) {
      this.accommodationsFacade.updateAccommodation(this.accommodationFormlyModel.toAccommodation() as Accommodations);
    }
    this.close();
  }
}
