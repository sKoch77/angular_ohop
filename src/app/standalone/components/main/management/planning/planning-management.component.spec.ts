import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { ProjectsFacade } from '../../../../../core/facades/projects.facade';
import { TasksFacade } from '../../../../../core/facades/tasks.facade';
import { Project } from '../../../../../models/projects/projects.model';
import { Task } from '../../../../../models/tasks/tasks.model';
import { PlanningManagementComponent } from './planning-management.component';

describe('PlanningManagementComponent', () => {
  const projects: Project[] = [
    { id: 'p1', title: 'Neue Webseite' },
    { id: 'p2', title: 'Plakate', notes: 'Druckerei anfragen' },
  ];
  const tasks: Task[] = [{ id: 't1', title: 'Entwurf', content: 'Motiv wählen', status: 'New', projectId: 'p2' }];

  let fixture: ComponentFixture<PlanningManagementComponent>;
  let projectsFacade: jasmine.SpyObj<ProjectsFacade>;
  let tasksFacade: jasmine.SpyObj<TasksFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    projectsFacade = jasmine.createSpyObj<ProjectsFacade>(
      'ProjectsFacade',
      ['loadProjects', 'getProjectById', 'createProject', 'deleteProject'],
      { projects$: of(projects) }
    );
    projectsFacade.getProjectById.and.callFake(id => of(projects.find(project => project.id === id)));
    tasksFacade = jasmine.createSpyObj<TasksFacade>(
      'TasksFacade',
      ['loadAllTasks', 'loadTasks', 'getTasksByProjectId', 'updateTask'],
      { tasks$: of(tasks) }
    );
    tasksFacade.getTasksByProjectId.and.returnValue(of(tasks));

    await TestBed.configureTestingModule({
      imports: [PlanningManagementComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: TasksFacade, useValue: tasksFacade },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    fixture = TestBed.createComponent(PlanningManagementComponent);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function projectSelect(): HTMLSelectElement {
    return element().querySelector('.projects-select-box') as HTMLSelectElement;
  }

  function headerButton(text: string): HTMLButtonElement {
    return Array.from(element().querySelectorAll<HTMLButtonElement>('app-page-header button')).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function selectProject(id: string): void {
    projectSelect().value = id;
    projectSelect().dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  it('should load the projects and all tasks', () => {
    expect(projectsFacade.loadProjects).toHaveBeenCalledTimes(1);
    expect(tasksFacade.loadAllTasks).toHaveBeenCalledTimes(1);
  });

  it('should show the page header', () => {
    expect(element().querySelector('app-page-header h1')?.textContent).toBe('tasks.management.heading');
  });

  it('should offer the projects for selection with a disabled placeholder', () => {
    const options = Array.from(projectSelect().options);

    expect(options.map(option => option.textContent?.trim())).toEqual([
      'projects.select.label',
      'Neue Webseite',
      'Plakate',
    ]);
    expect(options[0].disabled).toBeTrue();
    expect(options.slice(1).map(option => option.value)).toEqual(['p1', 'p2']);
  });

  it('should show no task board and disable deletion before a project is selected', () => {
    expect(element().querySelector('app-task-board')).toBeNull();
    expect(headerButton('projects.button.delete').disabled).toBeTrue();
  });

  it('should load the tasks and show the task board of the selected project', () => {
    selectProject('p2');

    expect(tasksFacade.loadTasks).toHaveBeenCalledOnceWith('p2');
    expect(projectsFacade.getProjectById).toHaveBeenCalledWith('p2');
    expect(element().querySelector('app-page-section .subheader-text')?.textContent).toBe('Plakate');
    expect(element().querySelector('app-task-board #New app-task-item h5')?.textContent).toBe('Entwurf');
    expect(headerButton('projects.button.delete').disabled).toBeFalse();
  });

  it('should toggle the project creation form', () => {
    headerButton('projects.new.button.create').click();
    fixture.detectChanges();

    expect(element().querySelector('app-project-create')).not.toBeNull();

    headerButton('projects.new.button.create').click();
    fixture.detectChanges();

    expect(element().querySelector('app-project-create')).toBeNull();
  });

  it('should hide the project creation form when it is canceled', () => {
    headerButton('projects.new.button.create').click();
    fixture.detectChanges();

    (element().querySelector('app-project-create .btn-outline-secondary') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(element().querySelector('app-project-create')).toBeNull();
  });

  it('should delete the selected project after confirmation and reset the selection', async () => {
    selectProject('p2');

    headerButton('projects.button.delete').click();
    TestBed.inject(ApplicationRef).tick();
    (modal()?.querySelector('app-project-delete .btn-primary') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(projectsFacade.deleteProject).toHaveBeenCalledOnceWith('p2', ['t1']);
    expect(modal()).toBeNull();
    expect(headerButton('projects.button.delete').disabled).toBeTrue();
  });

  it('should keep the selected project when the deletion is rejected', async () => {
    selectProject('p2');

    headerButton('projects.button.delete').click();
    TestBed.inject(ApplicationRef).tick();
    (modal()?.querySelector('app-project-delete .btn-outline-secondary') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(projectsFacade.deleteProject).not.toHaveBeenCalled();
    expect(modal()).toBeNull();
    expect(headerButton('projects.button.delete').disabled).toBeFalse();
  });
});
