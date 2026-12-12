import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Race } from '../../../../../../../models/races/races.model';

@Component({
  selector: 'app-results-overview-select-box',
  styleUrls: ['./results-overview-select-box.component.scss'],
  templateUrl: './results-overview-select-box.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule],
})
export class ResultsOverviewSelectBoxComponent implements OnInit {
  @Input({ required: true }) races!: Race[];
  @Output() readonly selectedRaceId = new EventEmitter<string>();

  selectedRace!: Race;
  isDropdownOpen = false;

  constructor(private elementRef: ElementRef) {}

  ngOnInit(): void {
    if (this.races?.length > 0) {
      this.selectedRace = this.races[0];
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isDropdownOpen = false;
    }
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  selectRaceOption(race: Race, event: Event): void {
    event.stopPropagation();
    this.selectedRace = race;
    this.selectedRaceId.emit(race.id);
    this.isDropdownOpen = false;
  }
}
