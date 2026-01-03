import { CommonModule } from '@angular/common';
import { Component, DestroyRef, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ConfigurationsFacade } from '../../../../core/facades/configurations.facade';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-image',
  standalone: true,
  templateUrl: './image.component.html',
  imports: [CommonModule, TranslateModule],
})
export class ImageComponent implements OnInit {
  @Input() imageName: string | null = null;
  @Input() src: string = '';
  @Input() width: string = '100%';
  @Input() height: string = 'auto';
  @Input() cssClass!: string;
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
    return this.imageName ? this.baseURL.concat(this.imageName) : this.src;
  }
}
