import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Articles } from '../../../../models/articles/articles.model';
import { ArticlesFacade } from '../../../../core/facades/articles.facade';
import { HomeRegistrationComponent } from './registration/home-registration.component';
import { ArticleListComponent } from './article-list/article-list.component';

@Component({
  selector: 'app-home',
  standalone: true,
  styleUrls: ['./home.component.scss'],
  templateUrl: './home.component.html',
  imports: [CommonModule, ArticleListComponent, HomeRegistrationComponent],
})
export class HomeComponent implements OnInit {
  articles$!: Observable<Articles[]>;

  constructor(private articlesFacade: ArticlesFacade) {
    this.articlesFacade.loadArticles();
  }

  ngOnInit(): void {
    this.articles$ = this.articlesFacade.articles$;
  }
}
