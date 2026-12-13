import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Race } from '../../../../../../../../models/races/races.model';

@Component({
  selector: 'app-race-table-header',
  templateUrl: './race-table-header.component.html',
  styleUrls: ['./race-table-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class RaceTableHeaderComponent {
  @Input() currentRace!: Race;
  @Input() attendees!: number;
}
