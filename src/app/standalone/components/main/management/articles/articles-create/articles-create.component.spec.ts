import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { AccountFacade } from '../../../../../../core/facades/account.facade';
import { ArticlesFacade } from '../../../../../../core/facades/articles.facade';
import { Articles } from '../../../../../../models/articles/articles.model';
import { ArticlesCreateComponent } from './articles-create.component';

describe('ArticlesCreateComponent', () => {
  let fixture: ComponentFixture<ArticlesCreateComponent>;
  let articlesFacade: jasmine.SpyObj<ArticlesFacade>;
  let contentPictures$: BehaviorSubject<string[]>;
  let modalService: NgbModal;

  beforeEach(async () => {
    articlesFacade = jasmine.createSpyObj<ArticlesFacade>('ArticlesFacade', ['createArticle']);
    const accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getContentPictures']);
    contentPictures$ = new BehaviorSubject(['start.jpg', 'finish.jpg']);
    accountFacade.getContentPictures.and.returnValue(contentPictures$);

    await TestBed.configureTestingModule({
      imports: [ArticlesCreateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: ArticlesFacade, useValue: articlesFacade },
        { provide: AccountFacade, useValue: accountFacade },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(ArticlesCreateComponent);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function field<T extends HTMLElement>(type: 'input' | 'textarea' | 'select', key: string): T {
    return element().querySelector(`${type}[id*="_${type}_${key}_"]`) as T;
  }

  function enter(type: 'input' | 'textarea', key: string, value: string): void {
    const control = field<HTMLInputElement | HTMLTextAreaElement>(type, key);
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function selectImage(label: string): void {
    const select = field<HTMLSelectElement>('select', 'image_url');
    select.selectedIndex = Array.from(select.options).findIndex(option => option.textContent?.trim() === label);
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function fillRequiredFields(): void {
    enter('input', 'headline_de', 'Neues Rennen');
    enter('input', 'headline_en', 'New race');
    enter('textarea', 'description_de', 'Bald geht es los');
    enter('textarea', 'description_en', 'Starting soon');
  }

  function clickButton(container: ParentNode, text: string): void {
    const button = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      candidate => candidate.textContent?.trim() === text
    );
    button?.click();
    TestBed.inject(ApplicationRef).tick();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function terminatedCount(): () => number {
    let count = 0;
    fixture.componentInstance.terminated.subscribe(() => count++);
    return () => count;
  }

  function imageOptions(): Array<string | undefined> {
    return Array.from(field<HTMLSelectElement>('select', 'image_url').options).map(option =>
      option.textContent?.trim()
    );
  }

  it('should offer the content pictures as image options', () => {
    expect(imageOptions()).toEqual(jasmine.arrayContaining(['start.jpg', 'finish.jpg']));
  });

  it('should replace the image options instead of appending duplicates when the pictures are emitted again', () => {
    contentPictures$.next(['start.jpg', 'podium.jpg']);
    fixture.detectChanges();

    const options = imageOptions();
    expect(options).toEqual(jasmine.arrayContaining(['start.jpg', 'podium.jpg']));
    expect(options).not.toContain('finish.jpg');
    expect(options.filter(option => option === 'start.jpg').length).toBe(1);
  });

  it('should create the article with the entered data and terminate after confirming', () => {
    const terminated = terminatedCount();
    fillRequiredFields();
    selectImage('finish.jpg');

    clickButton(element(), 'general.create');
    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe(
      'articles.management.create.confirmation.title.success'
    );
    clickButton(modal() as HTMLElement, 'general.create');

    const expected: Partial<Articles> = {
      headline_de: 'Neues Rennen',
      headline_en: 'New race',
      description_de: 'Bald geht es los',
      description_en: 'Starting soon',
      image_url: 'finish.jpg',
    };
    expect(articlesFacade.createArticle).toHaveBeenCalledOnceWith(expected as Articles);
    expect(terminated()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should show an error dialog listing the missing fields for an incomplete form', () => {
    enter('input', 'headline_de', 'Neues Rennen');

    clickButton(element(), 'general.create');
    fixture.detectChanges();

    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.form.invalid.title');
    expect(modal()?.querySelectorAll('li.text-danger').length).toBe(3);
    expect(field('input', 'headline_en').classList).toContain('is-invalid');
    expect(articlesFacade.createArticle).not.toHaveBeenCalled();
  });

  it('should neither create nor terminate when canceling the confirmation', () => {
    const terminated = terminatedCount();
    fillRequiredFields();

    clickButton(element(), 'general.create');
    clickButton(modal() as HTMLElement, 'general.cancel');

    expect(articlesFacade.createArticle).not.toHaveBeenCalled();
    expect(terminated()).toBe(0);
    expect(modal()).toBeNull();
  });

  it('should terminate without creating when canceling the form', () => {
    const terminated = terminatedCount();

    clickButton(element(), 'general.cancel');

    expect(terminated()).toBe(1);
    expect(articlesFacade.createArticle).not.toHaveBeenCalled();
  });
});
