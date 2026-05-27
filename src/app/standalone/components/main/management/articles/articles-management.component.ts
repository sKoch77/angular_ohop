import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { ArticlesFacade } from '../../../../../core/facades/articles.facade';
import { Articles } from '../../../../../models/articles/articles.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { ArticlesCreateComponent } from './articles-create/articles-create.component';
import { ArticlesListComponent } from './articles-list/articles-list.component';

@Component({
  selector: 'app-articles-management',
  standalone: true,
  templateUrl: './articles-management.component.html',
  styleUrls: ['./articles-management.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    ArticlesCreateComponent,
    ArticlesListComponent,
    PageHeaderComponent,
    PageSectionComponent,
  ],
})
export class ArticlesManagementComponent implements OnInit {
  articles$!: Observable<Articles[]>;
  createArticlesVisible: boolean = false;

  constructor(private articlesFacade: ArticlesFacade) {
    this.articlesFacade.loadArticles();
  }

  ngOnInit(): void {
    this.articles$ = this.articlesFacade.articles$;
  }

  toggleCreateArticlesComponent(): void {
    this.createArticlesVisible = !this.createArticlesVisible;
  }
}
