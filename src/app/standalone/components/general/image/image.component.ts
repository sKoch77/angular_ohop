import { CommonModule } from '@angular/common';
import { Component, DestroyRef, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { ConfigurationsFacade } from '../../../../core/facades/configurations.facade';

@Component({
  selector: 'app-image',
  templateUrl: './image.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslateModule],
})
export class ImageComponent implements OnInit {
  @Input() imageName: string | null = null;
  @Input() src: string = '';
  @Input() width: string = '100%';
  @Input() height: string = 'auto';
  @Input() cssClass!: string;
  @Input() imagePath!: string;
  baseURL: string = '';

  constructor(
    private configurationsFacade: ConfigurationsFacade,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.configurationsFacade.baseURL$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(url => {
      this.baseURL = url ? url.concat('/files/') : '';
    });
  }

  getImageUrl(): string {
    if (this.imagePath) {
      return 'assets/img/'.concat(this.imagePath);
    }
    return this.imageName ? this.baseURL.concat(this.imageName) : this.src;
  }
}
