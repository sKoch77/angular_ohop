import { CommonModule } from '@angular/common';
import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RaceObject } from '../../../../../../../models/races/races.interface';

import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RacesModel } from '../../../../../../../models/formly/races/races-formly.model';

@Component({
  selector: 'app-race-publish',
  templateUrl: './race-publish.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule, TranslateModule],
})
export class RacePublishComponent implements OnInit {
  @Input() currentRace!: RaceObject;
  @Output() closeModal = new EventEmitter<void>();

  raceForm: FormGroup;
  raceModel: RacesModel;
  raceFields!: Array<FormlyFieldConfig>;

  constructor(private racesFacade: RacesFacade) {
    this.raceModel = new RacesModel(inject(TranslateService));
    this.raceForm = new FormGroup({});
    this.raceFields = this.raceModel.getMainFormFields();
  }

  ngOnInit(): void {
    this.raceModel.fullFillModel(this.currentRace);
    this.raceForm.patchValue(this.raceModel);
  }

  closePublishModal(): void {
    this.closeModal.emit();
  }

  validToPublish(): boolean {
    return this.raceForm.valid;
  }

  publish(): void {
    if (this.currentRace) {
      this.racesFacade.updateRace({ ...this.raceModel.toRace(), status: 'FINISHED' });
    }
    this.closePublishModal();
  }
}
