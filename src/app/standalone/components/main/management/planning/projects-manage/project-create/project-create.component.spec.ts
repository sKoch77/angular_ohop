import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { ProjectCreateComponent } from './project-create.component';

describe('ProjectCreateComponent', () => {
  let fixture: ComponentFixture<ProjectCreateComponent>;
  let projectsFacade: jasmine.SpyObj<ProjectsFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    projectsFacade = jasmine.createSpyObj<ProjectsFacade>('ProjectsFacade', ['createProject']);

    await TestBed.configureTestingModule({
      imports: [ProjectCreateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: ProjectsFacade, useValue: projectsFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'projects.create.modal.description': 'Projekt <b>{{title}}</b> anlegen?',
    });
    translateService.use('de_DE');
    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    fixture = TestBed.createComponent(ProjectCreateComponent);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function titleInput(): HTMLInputElement {
    return element().querySelector('input[placeholder="projects.form.title.placeholder"]') as HTMLInputElement;
  }

  function button(text: string): HTMLButtonElement {
    return Array.from(element().querySelectorAll<HTMLButtonElement>('.btn-group-equal button')).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function enterTitle(value: string): void {
    titleInput().value = value;
    titleInput().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function openConfirmation(): void {
    button('general.create').click();
    TestBed.inject(ApplicationRef).tick();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function modalButton(text: string): HTMLButtonElement {
    return Array.from(modal()?.querySelectorAll<HTMLButtonElement>('.modal-footer button') ?? []).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function terminatedCount(): () => number {
    let count = 0;
    fixture.componentInstance.terminated.subscribe(() => count++);
    return () => count;
  }

  it('should show the heading and a required title field', () => {
    expect(element().querySelector('app-page-section-title')?.textContent?.trim()).toBe('projects.button.create');
    expect(element().querySelector('label')?.textContent).toContain('projects.form.title.label');
    expect(titleInput().required).toBeTrue();
  });

  it('should emit terminated without creating a project when canceling', () => {
    const terminated = terminatedCount();

    button('general.cancel').click();

    expect(terminated()).toBe(1);
    expect(projectsFacade.createProject).not.toHaveBeenCalled();
  });

  it('should ask for confirmation showing the entered title', () => {
    enterTitle('Neue Webseite');

    openConfirmation();

    expect(modal()?.querySelector('.modal-body p')?.innerHTML).toBe('Projekt <b>Neue Webseite</b> anlegen?');
    expect(modalButton('general.create')).toBeDefined();
    expect(projectsFacade.createProject).not.toHaveBeenCalled();
  });

  it('should create the project, clear the form and emit terminated after confirming', async () => {
    const terminated = terminatedCount();
    enterTitle('Neue Webseite');
    openConfirmation();

    modalButton('general.create').click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(projectsFacade.createProject).toHaveBeenCalledOnceWith({ id: '', title: 'Neue Webseite' });
    expect(terminated()).toBe(1);
    expect(titleInput().value).toBe('');
    expect(modal()).toBeNull();
  });

  it('should close the confirmation without creating a project when canceling it', async () => {
    const terminated = terminatedCount();
    enterTitle('Neue Webseite');
    openConfirmation();

    modalButton('general.cancel').click();
    await fixture.whenStable();

    expect(projectsFacade.createProject).not.toHaveBeenCalled();
    expect(terminated()).toBe(0);
    expect(modal()).toBeNull();
    expect(titleInput().value).toBe('Neue Webseite');
  });

  it('should mark the empty title as invalid when trying to create', () => {
    openConfirmation();
    fixture.detectChanges();

    expect(titleInput().classList).toContain('is-invalid');
  });

  it('should show an error dialog without create button for an empty title', () => {
    openConfirmation();

    expect(modal()?.querySelector('.confirmation-dialog-validation-error-header')?.textContent?.trim()).toBe(
      'general.form.invalid.title'
    );
    expect(modal()?.querySelector('.modal-body p')?.classList).toContain('text-danger');
    expect(modalButton('general.create')).toBeUndefined();
    expect(modalButton('general.cancel')).toBeDefined();
  });

  it('should not create a project for an invalid form even if submit is confirmed', () => {
    const terminated = terminatedCount();

    fixture.componentInstance.submit(true);

    expect(projectsFacade.createProject).not.toHaveBeenCalled();
    expect(terminated()).toBe(0);
  });
});
