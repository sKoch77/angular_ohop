import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-rules',
  standalone: true,
  styleUrls: ['./rules.component.scss'],
  templateUrl: './rules.component.html',
  imports: [CommonModule, TranslateModule],
})
export class RulesComponent {
}
