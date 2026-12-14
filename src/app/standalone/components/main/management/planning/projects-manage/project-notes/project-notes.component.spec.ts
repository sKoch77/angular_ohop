import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { Project } from '../../../../../../../models/projects/projects.model';
import { ProjectNotesComponent } from './project-notes.component';

describe('ProjectNotesComponent', () => {
  const project: Project = { id: 'p1', title: 'Neue Webseite', notes: 'Hosting klären' };

  let fixture: ComponentFixture<ProjectNotesComponent>;
  let projectsFacade: jasmine.SpyObj<ProjectsFacade>;

  beforeEach(async () => {
    projectsFacade = jasmine.createSpyObj<ProjectsFacade>('ProjectsFacade', ['getProjectById', 'updateProject']);

    await TestBed.configureTestingModule({
      imports: [ProjectNotesComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: ProjectsFacade, useValue: projectsFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectNotesComponent);
  });

  function render(shownProject: Project = project): HTMLElement {
    projectsFacade.getProjectById.and.returnValue(of(shownProject));
    fixture.componentRef.setInput('projectId', shownProject.id);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function notesTextarea(element: HTMLElement): HTMLTextAreaElement {
    return element.querySelector('textarea') as HTMLTextAreaElement;
  }

  function button(element: HTMLElement, text: string): HTMLButtonElement {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.text-end button')).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function closeModalCount(): () => number {
    let count = 0;
    fixture.componentInstance.closeModal.subscribe(() => count++);
    return () => count;
  }

  it('should show the notes of the project with the given id', () => {
    const element = render();

    expect(projectsFacade.getProjectById).toHaveBeenCalledOnceWith('p1');
    expect(element.querySelector('.offcanvas-header h3')?.textContent?.trim()).toBe('projects.button.notes');
    expect(element.querySelector('label')?.textContent).toContain('projects.form.notes.label');
    expect(notesTextarea(element).value).toBe('Hosting klären');
    expect(notesTextarea(element).placeholder).toBe('projects.form.notes.placeholder');
  });

  it('should show an empty textarea for a project without notes', () => {
    expect(notesTextarea(render({ id: 'p2', title: 'Plakate' })).value).toBe('');
  });

  it('should save the edited notes and close', () => {
    const element = render();
    const closed = closeModalCount();
    notesTextarea(element).value = 'Hosting bei Anbieter X';
    notesTextarea(element).dispatchEvent(new Event('input'));

    button(element, 'general.save').click();

    expect(projectsFacade.updateProject).toHaveBeenCalledOnceWith({
      id: 'p1',
      title: 'Neue Webseite',
      notes: 'Hosting bei Anbieter X',
    });
    expect(closed()).toBe(1);
  });

  it('should close without saving', () => {
    const element = render();
    const closed = closeModalCount();

    button(element, 'general.close').click();

    expect(projectsFacade.updateProject).not.toHaveBeenCalled();
    expect(closed()).toBe(1);
  });

  it('should show the notes once the project is loaded after opening', () => {
    const project$ = new Subject<Project | undefined>();
    projectsFacade.getProjectById.and.returnValue(project$);
    fixture.componentRef.setInput('projectId', 'p1');

    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(notesTextarea(element).value).toBe('');

    project$.next(project);
    fixture.detectChanges();

    expect(notesTextarea(element).value).toBe('Hosting klären');
  });

  it('should not save empty notes but mark them as invalid', () => {
    const element = render();
    const closed = closeModalCount();
    notesTextarea(element).value = '';
    notesTextarea(element).dispatchEvent(new Event('input'));

    button(element, 'general.save').click();
    fixture.detectChanges();

    expect(projectsFacade.updateProject).not.toHaveBeenCalled();
    expect(closed()).toBe(0);
    expect(notesTextarea(element).classList).toContain('is-invalid');
  });
});
