import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { TaskItemComponent } from './task-item.component';

describe('TaskItemComponent', () => {
  const task: Task = {
    id: 't1',
    title: 'Layout',
    content: 'Entwurf <b>erstellen</b>',
    status: 'New',
    members: ['Anna', 'Ben'],
    projectId: 'p1',
  };

  let fixture: ComponentFixture<TaskItemComponent>;
  let tasksFacade: jasmine.SpyObj<TasksFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    tasksFacade = jasmine.createSpyObj<TasksFacade>('TasksFacade', ['deleteTask', 'updateTask']);

    await TestBed.configureTestingModule({
      imports: [TaskItemComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: TasksFacade, useValue: tasksFacade },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'tasks.delete.modal.description': 'Aufgabe <b>{{id}}</b> löschen?' });
    translateService.use('de_DE');
    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    fixture = TestBed.createComponent(TaskItemComponent);
  });

  afterEach(() => modalService.dismissAll());

  function render(shownTask: Task = task): HTMLElement {
    fixture.componentRef.setInput('task', shownTask);
    fixture.componentRef.setInput('projectId', 'p1');
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function clickAction(element: HTMLElement, title: string): void {
    (element.querySelector(`.task-button-group button[title="${title}"]`) as HTMLButtonElement).click();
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

  it('should show the title, the html content and the members of the task', () => {
    const element = render();

    expect(element.querySelector('h5')?.textContent).toBe('Layout');
    expect(element.querySelector('.task-tile > p')?.innerHTML).toBe('Entwurf <b>erstellen</b>');
    expect(Array.from(element.querySelectorAll('.badge')).map(badge => badge.textContent)).toEqual(['Anna', 'Ben']);
  });

  it('should show no member badges for a task without members', () => {
    expect(render({ ...task, members: undefined }).querySelectorAll('.badge').length).toBe(0);
  });

  it('should open the update dialog prefilled with the task', () => {
    clickAction(render(), 'tasks.button.update');

    expect(modal()?.querySelector('app-task-update .modal-title')?.textContent?.trim()).toBe('tasks.button.update');
    expect(modal()?.querySelector<HTMLInputElement>('input[placeholder="tasks.form.title.placeholder"]')?.value).toBe(
      'Layout'
    );
  });

  it('should close the update dialog when it is canceled', async () => {
    clickAction(render(), 'tasks.button.update');

    modalButton('general.cancel').click();
    await fixture.whenStable();

    expect(modal()).toBeNull();
    expect(tasksFacade.updateTask).not.toHaveBeenCalled();
  });

  it('should ask for confirmation before deleting the task', () => {
    clickAction(render(), 'tasks.button.delete');

    expect(modal()?.querySelector('.modal-body p')?.innerHTML).toBe('Aufgabe <b>t1</b> löschen?');
    expect(tasksFacade.deleteTask).not.toHaveBeenCalled();
  });

  it('should delete the task after confirming', async () => {
    clickAction(render(), 'tasks.button.delete');

    modalButton('general.yes').click();
    await fixture.whenStable();

    expect(tasksFacade.deleteTask).toHaveBeenCalledOnceWith('t1');
    expect(modal()).toBeNull();
  });

  it('should not delete the task when deletion is rejected', async () => {
    clickAction(render(), 'tasks.button.delete');

    modalButton('general.no').click();
    await fixture.whenStable();

    expect(tasksFacade.deleteTask).not.toHaveBeenCalled();
    expect(modal()).toBeNull();
  });
});
