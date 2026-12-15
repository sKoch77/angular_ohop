import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { ArticlesFacade } from '../../../../../core/facades/articles.facade';
import { Articles } from '../../../../../models/articles/articles.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { ArticlesCreateComponent } from './articles-create/articles-create.component';
import { ArticlesListComponent } from './articles-list/articles-list.component';

@Component({
  selector: 'app-articles-management',
  templateUrl: './articles-management.component.html',
  styleUrls: ['./articles-management.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe, ArticlesCreateComponent, ArticlesListComponent, PageHeaderComponent, PageSectionComponent],
})
export class ArticlesManagementComponent implements OnInit {
  private articlesFacade = inject(ArticlesFacade);

  articles$!: Observable<Articles[]>;
  createArticlesVisible: boolean = false;

  constructor() {
    this.articlesFacade.loadArticles();
  }

  ngOnInit(): void {
    this.articles$ = this.articlesFacade.articles$;
  }

  toggleCreateArticlesComponent(): void {
    this.createArticlesVisible = !this.createArticlesVisible;
  }
}
