import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-registration-create-confirmation-dialog',
  standalone: true,
  templateUrl: './registration-create-confirmation-dialog.component.html',
  styleUrls: ['./registration-create-confirmation-dialog.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class RegistrationCreateConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() creationMode: boolean = true;
}
