import { Component, DestroyRef, inject, OnInit, TemplateRef, ChangeDetectionStrategy, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, combineLatest, distinctUntilChanged, map, of, startWith } from 'rxjs';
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

const sameEntries = (previous: string[], current: string[]): boolean =>
  previous.length === current.length && previous.every((entry, index) => entry === current[index]);

@Component({
  selector: 'app-race-create',
  templateUrl: './race-create.component.html',
  styleUrls: ['./race-create.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ReactiveFormsModule,
    FormlyModule,
    TranslatePipe,
    ConfirmDialogComponent,
    PageSectionTitleComponent,
    RaceConfirmationDialogComponent,
  ],
})
export class RaceCreateComponent implements OnInit {
  readonly terminated = output<boolean | undefined>();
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
  recipientEmailList: string[] = [];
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
    this.mainRaceFields = this.raceModel.getMainFormFields();
    this.preparingFormFields = this.raceModel.getPreparingFormFields();

    const senderEmailList$ = this.configurationsFacade.configurations$.pipe(
      map(config =>
        config && config.sender_email_address ? config.sender_email_address.split(',').map(email => email.trim()) : []
      ),
      distinctUntilChanged(sameEntries)
    );
    const fileNameList$ = this.accountFacade.getContentPictures().pipe(
      map(list => list ?? []),
      catchError(() => of<string[]>([])),
      startWith<string[]>([])
    );
    const recipientEmailList$ = this.teamsFacade.contactList$.pipe(
      map(list => list.map(team => team.contact).filter((contact): contact is string => contact !== undefined)),
      distinctUntilChanged(sameEntries)
    );

    combineLatest([senderEmailList$, fileNameList$, recipientEmailList$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([senderEmailList, fileNameList, recipientEmailList]) => {
        this.senderEmailList = senderEmailList;
        this.fileNameList = fileNameList;
        this.recipientEmailList = recipientEmailList;
        this.initForms();
      });
  }

  /**
   * (Re)builds the article and email fields with the current option lists. Values already entered by the user are
   * passed back into the models, so later emissions of the option sources do not reset the input.
   */
  initForms(): void {
    this.articleModel.fullFillModel(this.fileNameList, this.articleModel.toArticle() as Articles);
    this.articleFields = this.articleModel.getFormFields();
    this.emailModel.fullFillModel(
      this.recipientEmailList,
      this.senderEmailList,
      this.emailModel.toEmail(),
      this.fileNameList
    );
    this.emailFields = this.emailModel.getFormFields();
  }

  triggerResult(confirmed: boolean) {
    if (confirmed && this.raceForm.valid) {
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
  }

  open(content: TemplateRef<unknown>): void {
    // Mark all fields as touched to show validation errors if form is invalid
    if (this.raceForm.invalid) {
      this.raceForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true, scrollable: true });
  }

  close(): void {
    // TODO: The 'emit' function requires a mandatory boolean argument
    this.terminated.emit(undefined);
  }

  closeModal(confirmed: boolean): void {
    this.triggerResult(confirmed);
    this.modalService.dismissAll();
  }
}
