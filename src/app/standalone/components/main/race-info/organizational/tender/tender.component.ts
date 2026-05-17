import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-tender',
  standalone: true,
  styleUrls: ['./tender.component.scss'],
  templateUrl: './tender.component.html',
  imports: [CommonModule, TranslateModule],
})
export class TenderComponent {
}
