import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Articles } from '../../../../../models/articles/articles.model';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { Language } from '../../../../../models/configurations/configurations.model';
import { ArticleDetailsComponent } from './article-details/article-details.component';

@Component({
  selector: 'app-article',
  standalone: true,
  templateUrl: './article.component.html',
  styleUrls: ['./article.component.scss'],
  imports: [CommonModule, TranslateModule, ArticleDetailsComponent],
})
export class ArticleComponent implements OnInit {
  @Input() article!: Articles;

  private destroyRef = inject(DestroyRef);
  private selectedLanguage!: Language;
  height: string = '150px';
  moreDetailed: boolean = false;

  constructor(private accountFacade: AccountFacade) {}

  ngOnInit(): void {
    this.accountFacade
      .getSelectedLanguage()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(language => {
        this.selectedLanguage = language;
      });
  }

  getDescription(): string {
    let description = this.article.description_de;
    if (this.selectedLanguage.id === 'en_US') {
      description = this.article.description_en;
    }
    if (description.length <= 250) {
      return description;
    }
    return description.substring(0, 250) + '...&#32;';
  }

  getHeadline(): string {
    if (this.selectedLanguage.id === 'en_US') {
      return this.article.headline_en;
    }
    return this.article.headline_de;
  }

  clickMoreDetails(): void {
    this.moreDetailed = true;
  }

  clickLessDetails(): void {
    this.moreDetailed = false;
  }
}
