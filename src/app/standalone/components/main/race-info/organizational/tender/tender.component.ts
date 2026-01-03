import { Component } from '@angular/core';
import { ImageComponent } from '../../../../general/image/image.component';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-tender',
  standalone: true,
  templateUrl: './tender.component.html',
  imports: [ImageComponent, CommonModule, TranslateModule],
})
export class TenderComponent {
  imageUrl: string = 'tender.jpg';
}
