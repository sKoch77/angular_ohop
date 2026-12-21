import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-race-confirmation-dialog',
  templateUrl: './race-confirmation-dialog.component.html',
  styleUrls: ['./race-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class RaceConfirmationDialogComponent {
  readonly formGroup = input.required<FormGroup>();
  readonly mode = input<'create' | 'update' | 'publish'>('create');
}
