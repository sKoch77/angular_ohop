import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-race-confirmation-dialog',
  templateUrl: './race-confirmation-dialog.component.html',
  styleUrls: ['./race-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule],
})
export class RaceConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() mode: 'create' | 'update' | 'publish' = 'create';
}
