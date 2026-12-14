import { CommonModule } from '@angular/common';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Result } from '../../../../../../models/results/results.model';

@Component({
  selector: 'app-results-overview-table',
  styleUrls: ['./results-overview-table.component.scss'],
  templateUrl: './results-overview-table.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslateModule],
})
export class ResultsOverviewTableComponent {
  @Input({ required: true }) results!: Result[];

  readonly medalColors: Record<number, { color: string; light: string }> = {
    0: { color: '#f59e0b', light: '#fbbf24' }, // GOLD
    1: { color: '#c0c0c0', light: '#dcdcdc' }, // SILVER
    2: { color: '#b45309', light: '#d97706' }, // BRONZE
  };

  getMedalColor(index: number): string {
    return this.medalColors[index]?.color ?? '#6b7280';
  }

  getMedalColorLight(index: number): string {
    return this.medalColors[index]?.light ?? '#9ca3af';
  }
}
