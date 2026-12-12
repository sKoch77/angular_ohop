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
import { Team } from '../../../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-add-team-select-box',
  styleUrls: ['./add-team-select-box.component.scss'],
  templateUrl: './add-team-select-box.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule],
})
export class AddTeamSelectBoxComponent implements OnInit {
  @Input({ required: true }) teams!: Team[];
  @Output() readonly selectedTeamId = new EventEmitter<string>();

  selectedTeam!: Team;
  isDropdownOpen = false;

  constructor(private elementRef: ElementRef) {}

  ngOnInit(): void {
    if (this.teams?.length > 0) {
      this.teams = [...this.teams].sort((a, b) => a.name.localeCompare(b.name));
      this.selectedTeam = this.teams[0];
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

  selectTeamOption(team: Team, event: Event): void {
    event.stopPropagation();
    this.selectedTeam = team;
    this.selectedTeamId.emit(team.id);
    this.isDropdownOpen = false;
  }
}
