import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-confirm-dialog-content',
  templateUrl: 'confirm-dialog-content.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatButtonModule, TranslateModule],
})
export class ConfirmDialogContentComponent {
  resultType: string = 'cancel';

  confirm() {
    this.resultType = 'confirm';
  }
}
