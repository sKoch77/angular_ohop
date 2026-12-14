import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-user-role-update-confirmation-dialog',
  templateUrl: './user-role-update-confirmation-dialog.component.html',
  styleUrls: ['./user-role-update-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class UserRoleUpdateConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
}
