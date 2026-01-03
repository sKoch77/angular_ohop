import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Articles } from '../../../../../models/articles/articles.model';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { Language } from '../../../../../models/configurations/configurations.model';
import { ArticleComponent } from '../article/article.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-article-list',
  standalone: true,
  templateUrl: './article-list.component.html',
  styleUrls: ['./article-list.component.scss'],
  imports: [CommonModule, TranslateModule, ArticleComponent],
})
export class ArticleListComponent implements OnInit {
  @Input() articles$!: Observable<Articles[]>;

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
}
