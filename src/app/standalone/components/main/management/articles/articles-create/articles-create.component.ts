import { Component, DestroyRef, EventEmitter, inject, OnInit, Output, TemplateRef } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { ArticlesModel } from '../../../../../../models/formly/articles/articles-formly.model';
import { ArticlesFacade } from '../../../../../../core/facades/articles.facade';
import { Articles } from '../../../../../../models/articles/articles.model';
import { AccountFacade } from '../../../../../../core/facades/account.facade';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmDialogNewComponent } from '../../../../general/confirm-dialog/confirm-dialog-new.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-articles-create',
  standalone: true,
  templateUrl: './articles-create.component.html',
  imports: [ConfirmDialogNewComponent, CommonModule, ReactiveFormsModule, FormlyModule, TranslateModule],
})
export class ArticlesCreateComponent implements OnInit {
  @Output() terminated = new EventEmitter<boolean>();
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
    this.accountFacade.imageNameList$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(list => {
      if (list) {
        for (let i = 0; i < Object.keys(list).length; i++) {
          this.imageNameList.push(list[i]);
        }
      }
    });
    this.initializeForm();
  }

  private initializeForm(): void {
    this.createArticlesModel.fullFillModel(this.imageNameList);
    this.createArticlesFields = this.createArticlesModel.getFormFields();
  }

  submit(confirmed: boolean) {
    if (confirmed) {
      this.articlesFacade.createArticle(this.createArticlesModel.toArticle() as Articles);

      this.createArticlesForm.reset();
      this.createArticlesModel.fullFillModel(this.imageNameList);
    }
    this.modalService.dismissAll();
  }

  open(content: TemplateRef<unknown>): void {
    if (this.createArticlesForm.invalid) {
      this.createArticlesForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true });
  }
}
