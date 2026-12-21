import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { ApplicationRef, DebugElement, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NgbConfig, NgbModal, NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, defer, of } from 'rxjs';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Project } from '../../../../../../../models/projects/projects.model';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { TaskBoardComponent } from './task-board.component';

describe('TaskBoardComponent', () => {
  const project: Project = { id: 'p1', title: 'Neue Webseite', notes: 'Hosting klären' };
  const tasks: Task[] = [
    { id: 't1', title: 'Layout', content: 'Entwurf', status: 'New', projectId: 'p1' },
    { id: 't2', title: 'Texte', content: 'Inhalte', status: 'InProgress', projectId: 'p1' },
    { id: 't3', title: 'Domain', content: 'Registrieren', status: 'Resolved', projectId: 'p1' },
    { id: 't4', title: 'Hosting', content: 'Vertrag', status: 'Resolved', projectId: 'p1' },
  ];

  let fixture: ComponentFixture<TaskBoardComponent>;
  let tasksFacade: jasmine.SpyObj<TasksFacade>;
  let modalService: NgbModal;
  let offcanvasService: NgbOffcanvas;
  let tasks$: BehaviorSubject<Task[]>;

  beforeEach(async () => {
    tasksFacade = jasmine.createSpyObj<TasksFacade>('TasksFacade', ['updateTask', 'createTask', 'deleteTask']);
    const projectsFacade = jasmine.createSpyObj<ProjectsFacade>('ProjectsFacade', ['getProjectById', 'updateProject']);
    projectsFacade.getProjectById.and.returnValue(of(project));

    await TestBed.configureTestingModule({
      imports: [TaskBoardComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: TasksFacade, useValue: tasksFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    offcanvasService = TestBed.inject(NgbOffcanvas);
    tasks$ = new BehaviorSubject<Task[]>(tasks.map(task => ({ ...task })));

    fixture = TestBed.createComponent(TaskBoardComponent);
  });

  afterEach(() => {
    modalService.dismissAll();
    offcanvasService.dismiss();
  });

  function render({ project: shownProject }: { project?: Project } = { project }): HTMLElement {
    fixture.componentRef.setInput('tasks$', tasks$);
    fixture.componentRef.setInput('project', shownProject);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function counters(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('.number-display')).map(counter => counter.textContent?.trim() ?? '');
  }

  function columnTitles(element: HTMLElement, status: Task['status']): string[] {
    return Array.from(element.querySelectorAll(`#${status} app-task-item h5`)).map(title => title.textContent ?? '');
  }

  function dropList(status: Task['status']): DebugElement {
    return fixture.debugElement.query(By.css(`#${status}`));
  }

  function drop(from: Task['status'], to: Task['status'], previousIndex: number, currentIndex: number): void {
    const previousContainer = dropList(from).injector.get<CdkDropList<Task[]>>(CdkDropList);
    const container = dropList(to).injector.get<CdkDropList<Task[]>>(CdkDropList);
    const event: CdkDragDrop<Task[]> = {
      previousIndex,
      currentIndex,
      previousContainer,
      container,
      item: dropList(from).query(By.directive(CdkDrag)).injector.get(CdkDrag),
      isPointerOverContainer: true,
      distance: { x: 0, y: 0 },
      dropPoint: { x: 0, y: 0 },
      event: new MouseEvent('mouseup'),
    };
    dropList(to).triggerEventHandler('cdkDropListDropped', event);
    fixture.detectChanges();
  }

  it('should not render the board without project', () => {
    expect(render({}).querySelector('.task-board-container')).toBeNull();
  });

  it('should show the number of all, active and resolved tasks', () => {
    expect(counters(render())).toEqual(['4', '1', '2']);
  });

  it('should update the numbers when the tasks change', () => {
    const element = render();

    tasks$.next([tasks[0]]);
    fixture.detectChanges();

    expect(counters(element)).toEqual(['1', '0', '0']);
  });

  it('should not resubscribe to the tasks on every change detection', () => {
    let subscriptions = 0;
    const countedTasks$ = defer(() => {
      subscriptions++;
      return tasks$;
    });
    fixture.componentRef.setInput('tasks$', countedTasks$);
    fixture.componentRef.setInput('project', project);
    fixture.detectChanges();
    const initialSubscriptions = subscriptions;

    fixture.detectChanges();
    fixture.detectChanges();

    expect(subscriptions).toBe(initialSubscriptions);
    expect(counters(fixture.nativeElement)).toEqual(['4', '1', '2']);
  });

  it('should keep the project of a task when updating it from the board', () => {
    tasks$.next([{ ...tasks[0], members: ['Anna'] }]);
    const element = render();

    (element.querySelector('#New app-task-item .btn-link') as HTMLButtonElement).click();
    TestBed.inject(ApplicationRef).tick();
    (document.querySelector('ngb-modal-window app-task-update .btn-primary') as HTMLButtonElement).click();

    expect(tasksFacade.updateTask).toHaveBeenCalledOnceWith({ ...tasks[0], members: ['Anna'], projectId: 'p1' });
  });

  it('should sort the tasks into the columns by their status', () => {
    const element = render();

    expect(columnTitles(element, 'New')).toEqual(['Layout']);
    expect(columnTitles(element, 'InProgress')).toEqual(['Texte']);
    expect(columnTitles(element, 'Resolved')).toEqual(['Domain', 'Hosting']);
  });

  it('should show empty columns and zero counters without tasks', () => {
    tasks$.next([]);
    const element = render();

    expect(counters(element)).toEqual(['0', '0', '0']);
    expect(element.querySelectorAll('app-task-item').length).toBe(0);
    expect(element.querySelector('#New button')?.textContent?.trim()).toBe('tasks.status.new');
  });

  it('should move a dropped task into the target column and update its status', () => {
    const element = render();

    drop('New', 'InProgress', 0, 1);

    expect(columnTitles(element, 'New')).toEqual([]);
    expect(columnTitles(element, 'InProgress')).toEqual(['Texte', 'Layout']);
    expect(tasksFacade.updateTask).toHaveBeenCalledOnceWith({ ...tasks[0], status: 'InProgress' });
  });

  it('should resolve a task dropped into the resolved column', () => {
    render();

    drop('InProgress', 'Resolved', 0, 0);

    expect(tasksFacade.updateTask).toHaveBeenCalledOnceWith({ ...tasks[1], status: 'Resolved' });
  });

  it('should open the task creation dialog from the new column', async () => {
    const element = render();

    (element.querySelector('#New > button') as HTMLButtonElement).click();
    TestBed.inject(ApplicationRef).tick();

    const modal = document.querySelector('ngb-modal-window');
    expect(modal?.querySelector('app-task-create .modal-title')?.textContent?.trim()).toBe('tasks.create.title');

    (modal?.querySelector('.modal-footer .btn-outline-secondary') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(document.querySelector('ngb-modal-window')).toBeNull();
  });

  it('should open the notes of the project in an offcanvas and close it again', async () => {
    const element = render();

    (element.querySelector('.btn-tasks') as HTMLButtonElement).click();
    TestBed.inject(ApplicationRef).tick();

    const panel = document.querySelector('ngb-offcanvas-panel');
    expect(panel?.classList).toContain('offcanvas-end');
    expect(panel?.querySelector<HTMLTextAreaElement>('app-project-notes textarea')?.value).toBe('Hosting klären');

    (panel?.querySelector('.btn-outline-secondary') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(document.querySelector('ngb-offcanvas-panel')).toBeNull();
  });
});
