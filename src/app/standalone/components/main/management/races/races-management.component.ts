import { Component, DestroyRef, inject, OnInit, TemplateRef } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RaceCreateComponent } from './races-manage/race-create/race-create.component';
import { first, map } from 'rxjs';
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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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
  private translateService = inject(TranslateService);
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

  printRace(): void {
    this.resultFacade.results$(this.currentRace.id).pipe(first()).subscribe(results => {
      const doc = new jsPDF();

      // Title
      doc.setFontSize(18);
      const raceTitle = `${this.currentRace.year} - ${this.currentRace.location || ''}`;
      doc.text(raceTitle || this.translateService.instant('nav.results'), 14, 20);

      // Date
      doc.setFontSize(10);
      doc.text(new Date().toLocaleDateString(), 14, 28);

      // Sort results by rank
      const sortedResults = [...results].sort((a, b) => (a.rank || 999) - (b.rank || 999));

      // Table data
      const tableData = sortedResults.map(result => [
        result.rank?.toString() || '-',
        result.teamName,
        result.time
      ]);

      // Create table
      autoTable(doc, {
        startY: 35,
        head: [[
          this.translateService.instant('general.place'),
          this.translateService.instant('general.team'),
          this.translateService.instant('general.time')
        ]],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [66, 139, 202] }
      });

      // Get the final Y position after the first table
      let currentY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

      // Special Ranking: Highest Average Age
      if(this.currentRace.teamsWithTheHighestAverageAge && this.currentRace.teamsWithTheHighestAverageAge.length > 0) {

        // Title
        doc.setFontSize(14);
        doc.text(this.translateService.instant('general.special-ranking') + ": " + this.translateService.instant('races.management.component.details.age.label'), 14, currentY + 15);

        // Table data
        const teamsWithTheHighestAverageAgeTableData = this.currentRace.teamsWithTheHighestAverageAge.map(entry => [
          entry.teamName,
          entry.averageAge.toFixed(2)
        ]);

          // Create table
        autoTable(doc, {
          startY: currentY + 20,
          head: [[
            this.translateService.instant('general.team'),
            this.translateService.instant('races.management.component.table.age.text')
          ]],
          body: teamsWithTheHighestAverageAgeTableData,
          theme: 'striped',
          headStyles: { fillColor: [66, 139, 202] }
        });

        currentY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
      }

      // Special Ranking: Longest Journey
      if(this.currentRace.teamsWithTheLongestJourney && this.currentRace.teamsWithTheLongestJourney.length > 0) {

        // Title
        doc.setFontSize(14);
        doc.text(this.translateService.instant('general.special-ranking') + ": " + this.translateService.instant('races.management.component.details.distance.label'), 14, currentY + 15);

        // Table data
        const teamsWithTheLongestJourneyTableData = this.currentRace.teamsWithTheLongestJourney.map(entry => [
          entry.teamName,
          entry.distance.toString() + ' km'
        ]);

        // Create table
        autoTable(doc, {
          startY: currentY + 20,
          head: [[
            this.translateService.instant('general.team'),
            this.translateService.instant('general.kilometer')
          ]],
          body: teamsWithTheLongestJourneyTableData,
          theme: 'striped',
          headStyles: { fillColor: [66, 139, 202] }
        });

        currentY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
      }

      // Special Ranking: Most Women
      if(this.currentRace.teamsWithTheMostWoman && this.currentRace.teamsWithTheMostWoman.length > 0) {

        // Title
        doc.setFontSize(14);
        doc.text(this.translateService.instant('general.special-ranking') + ": " + this.translateService.instant('races.management.component.details.female.label'), 14, currentY + 15);

        // Table data
        const teamsWithTheMostWomanTableData = this.currentRace.teamsWithTheMostWoman.map(entry => [
          entry.teamName,
          entry.womanCount.toString()
        ]);

        // Create table
        autoTable(doc, {
          startY: currentY + 20,
          head: [[
            this.translateService.instant('general.team'),
            this.translateService.instant('general.numbers')
          ]],
          body: teamsWithTheMostWomanTableData,
          theme: 'striped',
          headStyles: { fillColor: [66, 139, 202] }
        });
      }


      // Download PDF
      const fileName = `race_${this.currentRace.year}_results_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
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
