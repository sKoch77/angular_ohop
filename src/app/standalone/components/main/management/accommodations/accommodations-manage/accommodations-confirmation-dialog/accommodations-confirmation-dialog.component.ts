import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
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
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() creationMode: boolean = true;
}
