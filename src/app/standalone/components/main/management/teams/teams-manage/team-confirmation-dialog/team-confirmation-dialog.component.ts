import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-team-confirmation-dialog',
  templateUrl: './team-confirmation-dialog.component.html',
  styleUrls: ['./team-confirmation-dialog.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslateModule],
})
export class TeamConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() creationMode: boolean = true;
}
