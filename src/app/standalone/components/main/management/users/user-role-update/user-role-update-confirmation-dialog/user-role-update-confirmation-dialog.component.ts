import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-user-role-update-confirmation-dialog',
  standalone: true,
  templateUrl: './user-role-update-confirmation-dialog.component.html',
  styleUrls: ['./user-role-update-confirmation-dialog.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class UserRoleUpdateConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
}
