import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { RacesModel } from '../../../../../../../models/formly/races/races-formly.model';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { RaceConfirmationDialogComponent } from '../race-confirmation-dialog/race-confirmation-dialog.component';

@Component({
  selector: 'app-race-update',
  templateUrl: './race-update.component.html',
  styleUrls: ['./race-update.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ReactiveFormsModule,
    FormlyModule,
    TranslateModule,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    RaceConfirmationDialogComponent,
  ],
})
export class RaceUpdateComponent implements OnInit {
  @Input() currentRace!: RaceObject;
  @Output() closeComponent = new EventEmitter<void>();
  raceForm: FormGroup;
  raceModel: RacesModel;
  raceFields!: Array<FormlyFieldConfig>;

  constructor(
    private racesFacade: RacesFacade,
    private modalService: NgbModal
  ) {
    this.raceModel = new RacesModel(inject(TranslateService));
    this.raceForm = new FormGroup({});
    this.raceFields = this.raceModel.getMainFormFields();
  }

  ngOnInit(): void {
    this.raceModel.fullFillModel(this.currentRace);
    this.raceForm.patchValue(this.raceModel);
  }

  updateRace(confirmed: boolean): void {
    if (this.currentRace && confirmed) {
      this.racesFacade.updateRace(this.raceModel.toRace());
      this.close();
    }
  }

  open(content: TemplateRef<unknown>): void {
    // Mark all fields as touched to show validation errors if form is invalid
    if (this.raceForm.invalid) {
      this.raceForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true, scrollable: true });
  }

  close(): void {
    this.closeComponent.emit();
  }

  closeModal(confirmed: boolean): void {
    this.updateRace(confirmed);
    this.modalService.dismissAll();
  }
}
