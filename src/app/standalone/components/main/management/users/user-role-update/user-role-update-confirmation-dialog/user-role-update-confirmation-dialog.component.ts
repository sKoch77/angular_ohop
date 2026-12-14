import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-user-role-update-confirmation-dialog',
  templateUrl: './user-role-update-confirmation-dialog.component.html',
  styleUrls: ['./user-role-update-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateModule],
})
export class UserRoleUpdateConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
}
