import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-team-confirmation-dialog',
  templateUrl: './team-confirmation-dialog.component.html',
  styleUrls: ['./team-confirmation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe],
})
export class TeamConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() creationMode: boolean = true;
}
