import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ChangeDetectionStrategy,
  output,
  input,
  inject,
} from '@angular/core';
import { Race } from '../../../../../../../models/races/races.model';

@Component({
  selector: 'app-results-overview-select-box',
  styleUrls: ['./results-overview-select-box.component.scss'],
  templateUrl: './results-overview-select-box.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ResultsOverviewSelectBoxComponent implements OnInit {
  private elementRef = inject(ElementRef);

  readonly races = input.required<Race[]>();
  readonly selectedRaceId = output<string>();

  selectedRace!: Race;
  isDropdownOpen = false;

  ngOnInit(): void {
    if (this.races()?.length > 0) {
      this.selectedRace = this.races()[0];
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
