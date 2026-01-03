import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ImageComponent } from '../../../../general/image/image.component';
import { AccountFacade } from '../../../../../../core/facades/account.facade';
import { Articles } from '../../../../../../models/articles/articles.model';
import { Language } from '../../../../../../models/configurations/configurations.model';

@Component({
  selector: 'app-article-details',
  standalone: true,
  templateUrl: './article-details.component.html',
  imports: [CommonModule, TranslateModule, ImageComponent],
})
export class ArticleDetailsComponent implements OnInit {
  @Input() article!: Articles;

  private destroyRef = inject(DestroyRef);
  selectedLanguage!: Language;
  file!: File | null;

  constructor(private accountFacade: AccountFacade) {}

  ngOnInit(): void {
    this.accountFacade
      .getSelectedLanguage()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(language => {
        this.selectedLanguage = language;
      });
  }

  getBackgroundColor(): string {
    return 'background-color-corporate-light-brown_5';
  }

  getDescription(): string {
    if (this.selectedLanguage.id === 'en_US') {
      return this.article.description_en;
    }
    return this.article.description_de;
  }

  getHeadline(): string {
    if (this.selectedLanguage.id === 'en_US') {
      return this.article.headline_en;
    }
    return this.article.headline_de;
  }

  transformDate(date: Date): string {
    return new Date(date).toLocaleDateString('de-DE');
  }

  getResponsiveClass(): string {
    if (this.article.image_position === 'LEFT' || this.article.image_position === 'RIGHT') {
      return 'col-12 col-md-8 d-md-flex';
    }
    return 'col-12';
  }
}
