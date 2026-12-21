import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ChangeDetectionStrategy,
  computed,
  output,
  input,
  inject,
} from '@angular/core';
import { Team } from '../../../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-add-team-select-box',
  styleUrls: ['./add-team-select-box.component.scss'],
  templateUrl: './add-team-select-box.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AddTeamSelectBoxComponent implements OnInit {
  private elementRef = inject(ElementRef);

  readonly teams = input.required<Team[]>();
  readonly selectedTeamId = output<string>();

  // UC-004 BR-004: The sorted teams are derived; the received input stays unchanged.
  readonly sortedTeams = computed(() => [...this.teams()].sort((a, b) => a.name.localeCompare(b.name)));

  selectedTeam!: Team;
  isDropdownOpen = false;

  ngOnInit(): void {
    if (this.sortedTeams().length > 0) {
      this.selectedTeam = this.sortedTeams()[0];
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
