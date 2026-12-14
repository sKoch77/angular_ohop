import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { Articles } from '../../../../../models/articles/articles.model';
import { ArticleComponent } from '../article/article.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-article-list',
  templateUrl: './article-list.component.html',
  styleUrls: ['./article-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, ArticleComponent],
})
export class ArticleListComponent {
  readonly articles$ = input.required<Observable<Articles[]>>();
}
