import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Project } from '../../../../../../../models/projects/projects.model';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { ProjectDeleteComponent } from './project-delete.component';

describe('ProjectDeleteComponent', () => {
  const project: Project = { id: 'p1', title: 'Neue Webseite', notes: 'Hosting klären' };
  const tasks: Task[] = [
    { id: 't1', title: 'Layout', content: 'Entwurf', status: 'New', projectId: 'p1' },
    { id: 't2', title: 'Texte', content: 'Inhalte', status: 'Resolved', projectId: 'p1' },
  ];

  let fixture: ComponentFixture<ProjectDeleteComponent>;
  let projectsFacade: jasmine.SpyObj<ProjectsFacade>;
  let tasksFacade: jasmine.SpyObj<TasksFacade>;
  let modalService: jasmine.SpyObj<NgbModal>;

  beforeEach(async () => {
    projectsFacade = jasmine.createSpyObj<ProjectsFacade>('ProjectsFacade', ['getProjectById', 'deleteProject']);
    tasksFacade = jasmine.createSpyObj<TasksFacade>('TasksFacade', ['getTasksByProjectId']);
    modalService = jasmine.createSpyObj<NgbModal>('NgbModal', ['dismissAll']);
    projectsFacade.getProjectById.and.returnValue(of(project));

    await TestBed.configureTestingModule({
      imports: [ProjectDeleteComponent],
      providers: [
        provideTranslateService(),
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: TasksFacade, useValue: tasksFacade },
        { provide: NgbModal, useValue: modalService },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'projects.delete.modal.description': 'Projekt <b>{{title}}</b> löschen?',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(ProjectDeleteComponent);
  });

  function render(projectTasks: Task[]): HTMLElement {
    tasksFacade.getTasksByProjectId.and.returnValue(of(projectTasks));
    fixture.componentRef.setInput('projectId', 'p1');
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function button(element: HTMLElement, text: string): HTMLButtonElement {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.modal-footer button')).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function closeModalCount(): () => number {
    let count = 0;
    fixture.componentInstance.closeModal.subscribe(() => count++);
    return () => count;
  }

  it('should load the project and its tasks by the given id', () => {
    render(tasks);

    expect(projectsFacade.getProjectById).toHaveBeenCalledOnceWith('p1');
    expect(tasksFacade.getTasksByProjectId).toHaveBeenCalledOnceWith('p1');
  });

  it('should ask whether the project with the given title should be deleted', () => {
    const element = render(tasks);

    expect(element.querySelector('.modal-body p')?.innerHTML).toBe('Projekt <b>Neue Webseite</b> löschen?');
    expect(Array.from(element.querySelectorAll('.modal-footer button')).map(b => b.textContent?.trim())).toEqual([
      'general.no',
      'general.yes',
    ]);
  });

  it('should delete the project together with its tasks after confirming', () => {
    const element = render(tasks);
    const closed = closeModalCount();

    button(element, 'general.yes').click();

    expect(projectsFacade.deleteProject).toHaveBeenCalledOnceWith('p1', ['t1', 't2']);
    expect(closed()).toBe(1);
    expect(modalService.dismissAll).toHaveBeenCalled();
  });

  it('should delete only the project when it has no tasks', () => {
    const element = render([]);

    button(element, 'general.yes').click();

    expect(projectsFacade.deleteProject).toHaveBeenCalledOnceWith('p1');
  });

  it('should only close the dialog when deletion is rejected', () => {
    const element = render(tasks);
    const closed = closeModalCount();

    button(element, 'general.no').click();

    expect(projectsFacade.deleteProject).not.toHaveBeenCalled();
    expect(closed()).toBe(0);
    expect(modalService.dismissAll).toHaveBeenCalledTimes(1);
  });
});
