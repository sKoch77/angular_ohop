import { Component, DestroyRef, inject, OnInit, TemplateRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RaceCreateComponent } from './races-manage/race-create/race-create.component';
import { map } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RaceUpdateComponent } from './races-manage/race-update/race-update.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AddTeamComponent } from './races-manage/add-team/add-team.component';
import { RaceDeleteComponent } from './races-manage/race-delete/race-delete.component';
import { RaceTableComponent } from './races-manage/race-table/race-table.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ResultFacade } from '../../../../../core/facades/result.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { Race } from '../../../../../models/races/races.model';
import { RacePublishComponent } from './races-manage/race-publish/race-publish.component';

@Component({
  selector: 'app-races-management',
  standalone: true,
  templateUrl: './races-management.component.html',
  styleUrls: ['./races-management.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    AddTeamComponent,
    RaceCreateComponent,
    RaceDeleteComponent,
    RaceUpdateComponent,
    RaceTableComponent,
    RacePublishComponent,
  ],
})
export class RacesManagementComponent implements OnInit {
  currentRace!: Race;
  private modalService = inject(NgbModal);
  addTeamVisible = false;
  updateRaceVisible = false;
  createRaceVisible = false;
  publishRaceVisible = false;
  private destroyRef = inject(DestroyRef);

  constructor(
    private racesFacade: RacesFacade,
    private resultFacade: ResultFacade
  ) {
    this.racesFacade.loadRaces();
  }

  ngOnInit(): void {
    this.racesFacade.races$
      .pipe(
        map(races => races.find(race => race.status !== 'FINISHED')),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(race => {
        if (race) {
          this.currentRace = race;
          this.resultFacade.loadResultsOfRace(this.currentRace.id);
        }
      });
  }

  toggleAddTeamComponent() {
    this.addTeamVisible = !this.addTeamVisible;
  }

  toggleUpdateRaceComponent() {
    this.updateRaceVisible = !this.updateRaceVisible;
  }

  toggleCreateRaceComponent() {
    this.createRaceVisible = !this.createRaceVisible;
  }

  togglePublishRaceComponent() {
    this.publishRaceVisible = !this.publishRaceVisible;
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
  }
}
