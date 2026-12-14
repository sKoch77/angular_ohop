import { Component, DestroyRef, inject, OnInit, TemplateRef, ChangeDetectionStrategy, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AccountFacade } from '../../../../../../core/facades/account.facade';
import { ArticlesFacade } from '../../../../../../core/facades/articles.facade';
import { Articles } from '../../../../../../models/articles/articles.model';
import { ArticlesModel } from '../../../../../../models/formly/articles/articles-formly.model';
import { ConfirmDialogComponent } from '../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../general/page-section/page-section-title/page-section-title.component';
import { ArticleCreateConfirmationDialogComponent } from './article-create-confirmation-dialog/article-create-confirmation-dialog.component';

@Component({
  selector: 'app-articles-create',
  templateUrl: './articles-create.component.html',
  styleUrls: ['./articles-create.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ConfirmDialogComponent,
    ReactiveFormsModule,
    FormlyModule,
    TranslatePipe,
    PageSectionTitleComponent,
    ArticleCreateConfirmationDialogComponent,
  ],
})
export class ArticlesCreateComponent implements OnInit {
  readonly terminated = output<void>();
  createArticlesForm = new FormGroup({});
  createArticlesModel: ArticlesModel;
  createArticlesFields!: Array<FormlyFieldConfig>;
  imageNameList: Array<string> = new Array<string>();

  private destroyRef = inject(DestroyRef);

  constructor(
    private accountFacade: AccountFacade,
    private articlesFacade: ArticlesFacade,
    private modalService: NgbModal
  ) {
    this.createArticlesModel = new ArticlesModel(inject(TranslateService));
  }

  ngOnInit(): void {
    this.accountFacade
      .getContentPictures()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(list => {
        if (list) {
          this.imageNameList = [];
          for (let i = 0; i < Object.keys(list).length; i++) {
            this.imageNameList.push(list[i]);
          }
        }
        this.initializeForm();
      });
  }

  private initializeForm(): void {
    this.createArticlesModel.fullFillModel(this.imageNameList);
    this.createArticlesFields = this.createArticlesModel.getFormFields();
  }

  submit() {
    this.articlesFacade.createArticle(this.createArticlesModel.toArticle() as Articles);
    this.close();
  }

  open(content: TemplateRef<unknown>): void {
    // Mark all fields as touched to show validation errors if form is invalid
    if (this.createArticlesForm.invalid) {
      this.createArticlesForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true });
  }

  close(): void {
    // TODO: The 'emit' function requires a mandatory boolean argument
    this.terminated.emit();
  }

  closeModal(confirmed: boolean): void {
    if (confirmed) {
      this.submit();
    }
    this.modalService.dismissAll();
  }
}
