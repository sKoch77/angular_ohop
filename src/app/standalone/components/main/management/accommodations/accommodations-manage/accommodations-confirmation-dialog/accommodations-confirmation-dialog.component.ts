import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-accommodations-confirmation-dialog',
  standalone: true,
  templateUrl: './accommodations-confirmation-dialog.component.html',
  styleUrls: ['./accommodations-confirmation-dialog.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class AccommodationsConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() creationMode: boolean = true;
}
