import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, OnInit, Output, TemplateRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccountFacade } from '../../../../../../../core/facades/account.facade';
import { ArticlesFacade } from '../../../../../../../core/facades/articles.facade';
import { ConfigurationsFacade } from '../../../../../../../core/facades/configurations.facade';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Articles } from '../../../../../../../models/articles/articles.model';
import { ArticlesModel } from '../../../../../../../models/formly/articles/articles-formly.model';
import { EmailsModel } from '../../../../../../../models/formly/emails/emails-formly.model';
import { RacesModel } from '../../../../../../../models/formly/races/races-formly.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { RaceConfirmationDialogComponent } from '../race-confirmation-dialog/race-confirmation-dialog.component';

@Component({
  selector: 'app-race-create',
  standalone: true,
  templateUrl: './race-create.component.html',
  styleUrls: ['./race-create.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormlyModule,
    TranslateModule,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    RaceConfirmationDialogComponent,
  ],
})
export class RaceCreateComponent implements OnInit {
  @Output() terminated = new EventEmitter<boolean>();
  raceForm = new FormGroup({});
  articleForm = new FormGroup({});
  emailForm = new FormGroup({});
  raceModel!: RacesModel;
  articleModel!: ArticlesModel;
  emailModel!: EmailsModel;
  mainRaceFields!: Array<FormlyFieldConfig>;
  preparingFormFields!: Array<FormlyFieldConfig>;
  articleFields!: Array<FormlyFieldConfig>;
  emailFields!: Array<FormlyFieldConfig>;
  fileNameList: Array<string> = new Array<string>();
  recipientEmailList!: string[];
  senderEmailList: string[] = [];

  private destroyRef = inject(DestroyRef);

  constructor(
    private modalService: NgbModal,
    private accountFacade: AccountFacade,
    private articlesFacade: ArticlesFacade,
    private racesFacade: RacesFacade,
    private configurationsFacade: ConfigurationsFacade,
    private teamsFacade: TeamsFacade
  ) {
    this.raceModel = new RacesModel(inject(TranslateService));
    this.articleModel = new ArticlesModel(inject(TranslateService));
    this.emailModel = new EmailsModel(inject(TranslateService));
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.configurationsFacade.configurations$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(config => {
      if (config && config.sender_email_address) {
        this.senderEmailList = config.sender_email_address.split(',').map(email => email.trim());
      }
    });
    this.accountFacade
      .getContentPictures()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(list => {
        if (list) {
          for (let i = 0; i < Object.keys(list).length; i++) {
            this.fileNameList.push(list[i]);
          }
        }
      });
    this.teamsFacade.contactList$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(list => {
      this.recipientEmailList = list
        .map(team => team.contact)
        .filter((contact): contact is string => contact !== undefined);
    });
    this.initForms();
  }

  initForms(): void {
    this.mainRaceFields = this.raceModel.getMainFormFields();
    this.preparingFormFields = this.raceModel.getPreparingFormFields();
    this.articleModel.fullFillModel(this.fileNameList);
    this.articleFields = this.articleModel.getFormFields();
    this.emailModel.fullFillModel(this.recipientEmailList, this.senderEmailList, undefined, this.fileNameList);
    this.emailFields = this.emailModel.getFormFields();
  }

  triggerResult(confirmed: boolean) {
    if (confirmed) {
      if (this.raceForm.valid) {
        if (this.articleForm.valid) {
          this.articlesFacade.createArticle(this.articleModel.toArticle() as Articles);
          this.articleForm.reset();
        }
        if (this.emailForm.valid) {
          this.accountFacade.sendEmail(this.emailModel.toEmail());
          this.emailForm.reset();
        }
        this.racesFacade.createRace(this.raceModel.toRace());
        this.raceForm.reset();
        this.terminated.emit(true);
      }
    } else {
      this.terminated.emit(true);
    }
  }

  open(content: TemplateRef<unknown>): void {
    // Mark all fields as touched to show validation errors if form is invalid
    if (this.raceForm.invalid) {
      this.raceForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true, scrollable: true });
  }

  close(): void {
    this.terminated.emit();
  }

  closeModal(confirmed: boolean): void {
    this.triggerResult(confirmed);
    this.modalService.dismissAll();
  }
}
