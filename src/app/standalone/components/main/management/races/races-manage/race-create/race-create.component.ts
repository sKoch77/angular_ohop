import { Component, DestroyRef, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RacesModel } from '../../../../../../../models/formly/races/races-formly.model';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { ArticlesModel } from '../../../../../../../models/formly/articles/articles-formly.model';
import { CommonModule } from '@angular/common';
import { EmailsModel } from '../../../../../../../models/formly/emails/emails-formly.model';
import { ArticlesFacade } from '../../../../../../../core/facades/articles.facade';
import { Articles } from '../../../../../../../models/articles/articles.model';
import { AccountFacade } from '../../../../../../../core/facades/account.facade';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { ConfigurationsFacade } from '../../../../../../../core/facades/configurations.facade';

@Component({
  selector: 'app-race-create',
  standalone: true,
  templateUrl: './race-create.component.html',
  imports: [CommonModule, ConfirmDialogComponent, ReactiveFormsModule, FormlyModule, TranslateModule],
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
    private accountFacade: AccountFacade,
    private articlesFacade: ArticlesFacade,
    private racesFacade: RacesFacade,
    private configurationsFacade: ConfigurationsFacade,
    private teamsFacade: TeamsFacade
  ) {
    this.raceModel = new RacesModel(inject(TranslateService));
    this.articleModel = new ArticlesModel(inject(TranslateService));
    this.emailModel = new EmailsModel(inject(TranslateService));
    this.accountFacade.loadImageNameList();
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.configurationsFacade.configurations$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(config => {
      if (config) {
        this.senderEmailList = config.sender_email_address.split(',').map(email => email.trim());
      }
    });
    this.accountFacade.imageNameList$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(list => {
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

  triggerResult(resultType: string) {
    if (resultType === 'confirm') {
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
}
