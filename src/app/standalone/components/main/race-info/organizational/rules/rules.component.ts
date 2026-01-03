import { Component } from '@angular/core';
import { ImageComponent } from '../../../../general/image/image.component';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-rules',
  standalone: true,
  templateUrl: './rules.component.html',
  imports: [ImageComponent, CommonModule, TranslateModule],
})
export class RulesComponent {
  imageUrl: string = 'paragraph.jpg';
}
