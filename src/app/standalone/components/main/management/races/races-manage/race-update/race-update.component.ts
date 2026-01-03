import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RacesModel } from '../../../../../../../models/formly/races/races-formly.model';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';

@Component({
  selector: 'app-race-update',
  standalone: true,
  templateUrl: './race-update.component.html',
  imports: [ReactiveFormsModule, FormlyModule, TranslateModule],
})
export class RaceUpdateComponent implements OnInit {
  @Input() currentRace!: RaceObject;
  @Output() closeComponent = new EventEmitter<void>();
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

  closeUpdateModal(): void {
    this.closeComponent.emit();
  }

  updateRace(): void {
    if (this.currentRace) {
      this.racesFacade.updateRace(this.raceModel.toRace());
    }
    this.closeUpdateModal();
  }
}
