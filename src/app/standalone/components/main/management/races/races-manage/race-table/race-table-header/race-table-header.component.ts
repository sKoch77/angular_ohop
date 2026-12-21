import { Component, ChangeDetectionStrategy, input } from '@angular/core';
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
  readonly currentRace = input<Race>();
  readonly attendees = input<number>();
}
