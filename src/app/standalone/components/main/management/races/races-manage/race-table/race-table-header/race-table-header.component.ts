import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Race } from '../../../../../../../../models/races/races.model';

@Component({
  selector: 'app-race-table-header',
  templateUrl: './race-table-header.component.html',
  styleUrls: ['./race-table-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule],
})
export class RaceTableHeaderComponent {
  @Input() currentRace!: Race;
  @Input() attendees!: number;
}
