import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Race } from '../../../../../../../../models/races/races.model';

@Component({
  selector: 'app-race-table-header',
  standalone: true,
  templateUrl: './race-table-header.component.html',
  styleUrls: ['./race-table-header.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class RaceTableHeaderComponent {
  @Input() currentRace!: Race;
  @Input() attendees!: number;
}
