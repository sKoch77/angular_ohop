import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-accommodations-confirmation-dialog',
  templateUrl: './accommodations-confirmation-dialog.component.html',
  styleUrls: ['./accommodations-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class AccommodationsConfirmationDialogComponent {
  readonly formGroup = input.required<FormGroup>();
  readonly creationMode = input<boolean>(true);
}
