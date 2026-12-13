import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ImageComponent } from '../../../../general/image/image.component';

@Component({
  selector: 'app-journey',
  templateUrl: './journey.component.html',
  styleUrls: ['./journey.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ImageComponent, TranslatePipe],
})
export class JourneyComponent {
  imagePath: string = 'content/lageplan.jpg';
}
