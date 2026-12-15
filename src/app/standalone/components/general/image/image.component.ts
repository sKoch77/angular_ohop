import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { ConfigurationsFacade } from '../../../../core/facades/configurations.facade';

@Component({
  selector: 'app-image',
  templateUrl: './image.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslatePipe],
})
export class ImageComponent implements OnInit {
  private configurationsFacade = inject(ConfigurationsFacade);
  private destroyRef = inject(DestroyRef);

  readonly imageName = input<string | null>(null);
  readonly src = input<string>('');
  readonly width = input<string>('100%');
  readonly height = input<string>('auto');
  readonly cssClass = input<string>();
  readonly imagePath = input<string>();
  baseURL: string = '';

  ngOnInit(): void {
    this.configurationsFacade.baseURL$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(url => {
      this.baseURL = url ? url.concat('/files/') : '';
    });
  }

  getImageUrl(): string {
    const imagePath = this.imagePath();
    if (imagePath) {
      return 'assets/img/'.concat(imagePath);
    }
    const imageName = this.imageName();
    return imageName ? this.baseURL.concat(imageName) : this.src();
  }
}
