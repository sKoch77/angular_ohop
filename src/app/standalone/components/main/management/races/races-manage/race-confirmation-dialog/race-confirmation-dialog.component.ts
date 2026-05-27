import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-race-confirmation-dialog',
  standalone: true,
  templateUrl: './race-confirmation-dialog.component.html',
  styleUrls: ['./race-confirmation-dialog.component.scss'],
  imports: [CommonModule, TranslateModule],
})
export class RaceConfirmationDialogComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() mode: 'create' | 'update' | 'publish' = 'create';
}
