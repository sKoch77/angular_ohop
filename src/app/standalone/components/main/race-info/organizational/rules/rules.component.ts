import { Component, ChangeDetectionStrategy } from '@angular/core';

import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-rules',
  styleUrls: ['./rules.component.scss'],
  templateUrl: './rules.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class RulesComponent {}
