import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArticlesListComponent } from './articles-list/articles-list.component';
import { ArticlesCreateComponent } from './articles-create/articles-create.component';
import { Articles } from '../../../../../models/articles/articles.model';
import { Observable } from 'rxjs';
import { ArticlesFacade } from '../../../../../core/facades/articles.facade';
import { TranslateModule } from '@ngx-translate/core';
import { ArticlesFileUploadComponent } from './articles-file-upload/articles-file-upload.component';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { ArticlesFileDeletionComponent } from './articles-file-deletion/articles-file-deletion.component';

@Component({
  selector: 'app-articles-management',
  standalone: true,
  templateUrl: './articles-management.component.html',
  styleUrls: ['./articles-management.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    ArticlesCreateComponent,
    ArticlesFileDeletionComponent,
    ArticlesFileUploadComponent,
    ArticlesListComponent,
  ],
})
export class ArticlesManagementComponent implements OnInit {
  articles$!: Observable<Articles[]>;
  isUploadTabActive: boolean = true;
  isDeleteTabActive: boolean = false;
  isCreateTabActive: boolean = false;
  isTableTabActive: boolean = false;

  constructor(
    private accountFacade: AccountFacade,
    private articlesFacade: ArticlesFacade
  ) {
    this.articlesFacade.loadArticles();
    this.accountFacade.loadImageNameList();
  }

  ngOnInit(): void {
    this.articles$ = this.articlesFacade.articles$;
  }

  activateUploadTab(): void {
    this.deactivateAllTabs();
    this.isUploadTabActive = true;
  }

  activateDeleteTab(): void {
    this.deactivateAllTabs();
    this.isDeleteTabActive = true;
  }

  activateCreateTab(): void {
    this.deactivateAllTabs();
    this.isCreateTabActive = true;
  }

  activateTableTab(): void {
    this.deactivateAllTabs();
    this.isTableTabActive = true;
  }

  private deactivateAllTabs(): void {
    this.isUploadTabActive = false;
    this.isDeleteTabActive = false;
    this.isCreateTabActive = false;
    this.isTableTabActive = false;
  }
}
