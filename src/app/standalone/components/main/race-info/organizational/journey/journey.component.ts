import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ImageComponent } from '../../../../general/image/image.component';

@Component({
  selector: 'app-journey',
  standalone: true,
  templateUrl: './journey.component.html',
  styleUrls: ['./journey.component.scss'],
  imports: [ImageComponent, CommonModule, TranslateModule],
})
export class JourneyComponent {
  imagePath: string = 'content/lageplan.jpg';
}
