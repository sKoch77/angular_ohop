import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';

@Component({
  selector: 'app-delete-race',
  templateUrl: './race-delete.component.html',
  standalone: true,
  imports: [CommonModule, TranslateModule],
})
export class RaceDeleteComponent implements OnInit {
  @Input() currentRace!: RaceObject;
  @Output() closeModal = new EventEmitter<void>();
  validToDelete = false;

  constructor(private racesFacade: RacesFacade) {}

  ngOnInit(): void {
    this.validToDelete = this.currentRace.result ? this.currentRace.result.length === 0 : true;
  }

  closeDeleteModal(): void {
    this.closeModal.emit();
  }

  deleteTeam(): void {
    if (this.currentRace) {
      this.racesFacade.deleteRace(this.currentRace.id);
    }
    this.closeDeleteModal();
  }
}
