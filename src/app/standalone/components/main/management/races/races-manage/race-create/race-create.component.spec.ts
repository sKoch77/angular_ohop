import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { AccountFacade } from '../../../../../../../core/facades/account.facade';
import { ArticlesFacade } from '../../../../../../../core/facades/articles.facade';
import { ConfigurationsFacade } from '../../../../../../../core/facades/configurations.facade';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Articles } from '../../../../../../../models/articles/articles.model';
import { RaceObject } from '../../../../../../../models/races/races.interface';
import { Team } from '../../../../../../../models/teams/teams.model';
import { ConfigurationState } from '../../../../../../../store/core/core/core.reducer';
import { RaceCreateComponent } from './race-create.component';

describe('RaceCreateComponent', () => {
  const configuration: ConfigurationState = {
    selectedLanguage: { id: 'de_DE', shortName: 'DE' },
    languages: [{ id: 'de_DE', shortName: 'DE' }],
    sender_email_address: 'info@ohop.de, verein@ohop.de',
    loading: false,
  };
  const contacts: Team[] = [
    { id: 'team-1', name: 'Wikinger', club: 'RV Gera', registered: 'false', contact: 'wikinger@example.org' },
    { id: 'team-2', name: 'Nixen', club: 'KC Jena', registered: 'false', contact: 'nixen@example.org' },
  ];

  let fixture: ComponentFixture<RaceCreateComponent>;
  let accountFacade: jasmine.SpyObj<AccountFacade>;
  let articlesFacade: jasmine.SpyObj<ArticlesFacade>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let contacts$: BehaviorSubject<Team[]>;
  let modalService: NgbModal;

  beforeEach(async () => {
    contacts$ = new BehaviorSubject<Team[]>(contacts);
    accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getContentPictures', 'sendEmail']);
    articlesFacade = jasmine.createSpyObj<ArticlesFacade>('ArticlesFacade', ['createArticle']);
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['createRace']);
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['loadTeams'], { contactList$: contacts$ });
    accountFacade.getContentPictures.and.returnValue(of(['start.jpg', 'finish.jpg']));

    await TestBed.configureTestingModule({
      imports: [RaceCreateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: AccountFacade, useValue: accountFacade },
        { provide: ArticlesFacade, useValue: articlesFacade },
        { provide: RacesFacade, useValue: racesFacade },
        { provide: TeamsFacade, useValue: teamsFacade },
        { provide: ConfigurationsFacade, useValue: { configurations$: of(configuration) } },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
  });

  afterEach(() => modalService.dismissAll());

  function render(): HTMLElement {
    fixture = TestBed.createComponent(RaceCreateComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function raceField(element: HTMLElement, key: string): HTMLInputElement {
    return element.querySelector(`form > formly-form:last-of-type [id*="_${key}_"]`) as HTMLInputElement;
  }

  function enter(control: HTMLInputElement | HTMLTextAreaElement, value: string): void {
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function check(element: HTMLElement, key: 'createArticle' | 'sendAnnouncementEmail'): void {
    (element.querySelector(`input[type="checkbox"][id*="_${key}_"]`) as HTMLInputElement).click();
    fixture.detectChanges();
  }

  function section(element: HTMLElement, title: string): HTMLElement | undefined {
    return Array.from(element.querySelectorAll<HTMLElement>('.chat-entry-create')).find(
      entry => entry.querySelector('h3')?.textContent === title
    );
  }

  function optionLabels(select: HTMLSelectElement | null | undefined): string[] {
    return Array.from(select?.options ?? [])
      .map(option => option.textContent?.trim() ?? '')
      .filter(label => label !== '');
  }

  function buttons(element: HTMLElement): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.btn-group-equal button'));
  }

  function openConfirmation(element: HTMLElement): void {
    buttons(element)[0].click();
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
  }

  function dialogTitle(): string | undefined {
    return document.querySelector('ngb-modal-window .modal-title')?.textContent?.trim();
  }

  function dialogButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll<HTMLButtonElement>('ngb-modal-window .modal-footer button'));
  }

  function terminatedValues(): (boolean | undefined)[] {
    const values: (boolean | undefined)[] = [];
    fixture.componentInstance.terminated.subscribe(value => values.push(value));
    return values;
  }

  function fillValidRace(element: HTMLElement): void {
    enter(raceField(element, 'day'), '15.05.');
    enter(raceField(element, 'year'), '2027');
  }

  describe('form', () => {
    it('should load the teams', () => {
      render();

      expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
    });

    it('should show the race fields with the default location', () => {
      const element = render();

      expect(raceField(element, 'day').placeholder).toBe('races.create.day.placeholder');
      expect(raceField(element, 'day').value).toBe('');
      expect(raceField(element, 'location').value).toBe('SEZ Kloster');
      expect(element.querySelectorAll('input[type="checkbox"]').length).toBe(2);
    });

    it('should hide the article and email forms by default', () => {
      const element = render();

      expect(section(element, 'articles.management.create.title')).toBeUndefined();
      expect(section(element, 'email.create.title')).toBeUndefined();
    });

    it('should show the article form with the content pictures when an article should be created', () => {
      const element = render();

      check(element, 'createArticle');

      const articleSection = section(element, 'articles.management.create.title');
      expect(articleSection).toBeDefined();
      expect(optionLabels(articleSection?.querySelector('select'))).toEqual([
        'articles.create.image-url.placeholder',
        'start.jpg',
        'finish.jpg',
      ]);
    });

    it('should show the email form with contacts and sender addresses when an email should be sent', () => {
      const element = render();

      check(element, 'sendAnnouncementEmail');

      const selects = section(element, 'email.create.title')?.querySelectorAll('select');
      expect(optionLabels(selects?.[0])).toEqual(['wikinger@example.org', 'nixen@example.org']);
      expect(optionLabels(selects?.[1])).toEqual(['email.from.placeholder', 'info@ohop.de', 'verein@ohop.de']);
    });

    it('should render the article and email forms as article form sections', () => {
      const element = render();

      check(element, 'createArticle');
      check(element, 'sendAnnouncementEmail');

      const sections = Array.from(element.querySelectorAll('.chat-entry-create')).map(entry => entry.parentElement);
      expect(sections.length).toBe(2);
      sections.forEach(entry => {
        expect(entry?.classList).toContain('article-form-section');
        expect(entry?.classList).toContain('row');
      });
    });

    it('should offer content pictures that are loaded after the form was initialized', () => {
      const pictures$ = new Subject<string[]>();
      accountFacade.getContentPictures.and.returnValue(pictures$);
      const element = render();

      pictures$.next(['start.jpg']);
      check(element, 'createArticle');
      check(element, 'sendAnnouncementEmail');

      const articleSection = section(element, 'articles.management.create.title');
      expect(optionLabels(articleSection?.querySelector('select'))).toEqual([
        'articles.create.image-url.placeholder',
        'start.jpg',
      ]);
      const emailSelects = section(element, 'email.create.title')?.querySelectorAll('select');
      expect(optionLabels(emailSelects?.[2])).toEqual(['start.jpg']);
    });

    it('should offer contacts that are loaded after the form was initialized', () => {
      contacts$.next([]);
      const element = render();

      contacts$.next(contacts);
      check(element, 'sendAnnouncementEmail');

      const selects = section(element, 'email.create.title')?.querySelectorAll('select');
      expect(optionLabels(selects?.[0])).toEqual(['wikinger@example.org', 'nixen@example.org']);
    });

    it('should keep the entered values when the options are loaded later', () => {
      const pictures$ = new Subject<string[]>();
      accountFacade.getContentPictures.and.returnValue(pictures$);
      const element = render();
      fillValidRace(element);
      check(element, 'createArticle');
      check(element, 'sendAnnouncementEmail');
      enter(
        section(element, 'articles.management.create.title')?.querySelector(
          '[id*="_headline_de_"]'
        ) as HTMLInputElement,
        'Anmeldung offen'
      );
      enter(
        section(element, 'email.create.title')?.querySelector('[id*="_subject_"]') as HTMLInputElement,
        'Einladung'
      );

      pictures$.next(['start.jpg']);
      fixture.detectChanges();

      expect(
        (
          section(element, 'articles.management.create.title')?.querySelector(
            '[id*="_headline_de_"]'
          ) as HTMLInputElement
        ).value
      ).toBe('Anmeldung offen');
      expect(
        (section(element, 'email.create.title')?.querySelector('[id*="_subject_"]') as HTMLInputElement).value
      ).toBe('Einladung');
      expect(raceField(element, 'day').value).toBe('15.05.');
    });
  });

  describe('create', () => {
    it('should create the race after confirmation and terminate', async () => {
      const element = render();
      const values = terminatedValues();
      fillValidRace(element);

      openConfirmation(element);
      expect(dialogTitle()).toBe('races.management.create.confirmation.title.success');
      expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.cancel', 'general.create']);
      dialogButtons()[1].click();
      await fixture.whenStable();

      expect(racesFacade.createRace).toHaveBeenCalledOnceWith(
        jasmine.objectContaining<RaceObject>({ day: '15.05.', year: 2027, location: 'SEZ Kloster' })
      );
      expect(values).toEqual([true]);
      expect(modalService.hasOpenModals()).toBeFalse();
    });

    it('should also create an empty article and send an empty email when both options are not selected', () => {
      const element = render();
      fillValidRace(element);

      openConfirmation(element);
      dialogButtons()[1].click();

      expect(articlesFacade.createArticle).toHaveBeenCalledOnceWith(
        jasmine.objectContaining<Articles>({ headline_de: '', headline_en: '', description_de: '' })
      );
      expect(accountFacade.sendEmail).toHaveBeenCalledOnceWith(
        jasmine.objectContaining({ subject: '', recipients: [], content: '' })
      );
    });

    it('should create the article with the entered values', () => {
      const element = render();
      fillValidRace(element);
      check(element, 'createArticle');
      const articleSection = section(element, 'articles.management.create.title') as HTMLElement;
      enter(articleSection.querySelector('[id*="_headline_de_"]') as HTMLInputElement, 'Anmeldung offen');
      enter(articleSection.querySelector('[id*="_headline_en_"]') as HTMLInputElement, 'Registration open');
      enter(articleSection.querySelector('[id*="_description_de_"]') as HTMLTextAreaElement, 'Jetzt anmelden');
      enter(articleSection.querySelector('[id*="_description_en_"]') as HTMLTextAreaElement, 'Register now');

      openConfirmation(element);
      dialogButtons()[1].click();

      expect(articlesFacade.createArticle).toHaveBeenCalledOnceWith(
        jasmine.objectContaining<Articles>({
          headline_de: 'Anmeldung offen',
          headline_en: 'Registration open',
          description_de: 'Jetzt anmelden',
          description_en: 'Register now',
        })
      );
      expect(racesFacade.createRace).toHaveBeenCalledTimes(1);
    });

    it('should create the race without article when the article form is incomplete', () => {
      const element = render();
      fillValidRace(element);
      check(element, 'createArticle');

      openConfirmation(element);
      dialogButtons()[1].click();

      expect(articlesFacade.createArticle).not.toHaveBeenCalled();
      expect(racesFacade.createRace).toHaveBeenCalledTimes(1);
    });

    it('should only allow canceling and show the validation errors for a missing day', () => {
      const element = render();

      openConfirmation(element);
      fixture.detectChanges();

      expect(dialogTitle()).toBe('general.form.invalid.title');
      expect(dialogButtons().map(button => button.textContent?.trim())).toEqual(['general.cancel']);
      expect(document.querySelector('ngb-modal-window app-race-confirmation-dialog li.text-danger')).not.toBeNull();
      expect(element.querySelector('.invalid-feedback')?.textContent?.trim()).toBe(
        'races.create.validation.day.required'
      );
    });

    it('should only close the confirmation and keep the form when the confirmation is canceled', async () => {
      const element = render();
      const values = terminatedValues();
      fillValidRace(element);

      openConfirmation(element);
      dialogButtons()[0].click();
      await fixture.whenStable();

      expect(racesFacade.createRace).not.toHaveBeenCalled();
      expect(values).toEqual([]);
      expect(modalService.hasOpenModals()).toBeFalse();
      expect(raceField(element, 'day').value).toBe('15.05.');
    });

    it('should only close the error dialog and keep the form when the race is invalid', async () => {
      const element = render();
      const values = terminatedValues();

      openConfirmation(element);
      dialogButtons()[0].click();
      await fixture.whenStable();

      expect(racesFacade.createRace).not.toHaveBeenCalled();
      expect(values).toEqual([]);
      expect(modalService.hasOpenModals()).toBeFalse();
    });

    it('should terminate without creating a race when canceling', () => {
      const element = render();
      const values = terminatedValues();

      buttons(element)[1].click();

      expect(values).toEqual([undefined]);
      expect(racesFacade.createRace).not.toHaveBeenCalled();
    });
  });
});
