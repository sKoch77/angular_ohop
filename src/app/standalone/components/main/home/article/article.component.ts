import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { Articles } from '../../../../../models/articles/articles.model';
import { Language } from '../../../../../models/configurations/configurations.model';
import { ImageComponent } from '../../../general/image/image.component';

@Component({
  selector: 'app-article',
  templateUrl: './article.component.html',
  styleUrls: ['./article.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslatePipe, ImageComponent],
})
export class ArticleComponent implements OnInit {
  readonly article = input.required<Articles>();
  readonly imagePathPrefix = 'content/';

  private destroyRef = inject(DestroyRef);
  private selectedLanguage!: Language;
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
    let description = this.article().description_de;
    if (this.selectedLanguage.id === 'en_US') {
      description = this.article().description_en;
    }
    if (description.length <= 250 || this.moreDetailed) {
      return description;
    }
    return description.substring(0, 250) + '...&#32;';
  }

  getHeadline(): string {
    if (this.selectedLanguage.id === 'en_US') {
      return this.article().headline_en;
    }
    return this.article().headline_de;
  }

  clickMoreDetails(): void {
    this.moreDetailed = true;
  }

  clickLessDetails(): void {
    this.moreDetailed = false;
  }
}
