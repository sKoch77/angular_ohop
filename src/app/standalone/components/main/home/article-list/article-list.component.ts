import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Articles } from '../../../../../models/articles/articles.model';
import { ArticleComponent } from '../article/article.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-article-list',
  standalone: true,
  templateUrl: './article-list.component.html',
  styleUrls: ['./article-list.component.scss'],
  imports: [CommonModule, ArticleComponent],
})
export class ArticleListComponent {
  @Input() articles$!: Observable<Articles[]>;
}
