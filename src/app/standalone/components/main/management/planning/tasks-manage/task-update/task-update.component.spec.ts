import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { TaskUpdateComponent } from './task-update.component';

describe('TaskUpdateComponent', () => {
  const task: Task = {
    id: 't1',
    title: 'Layout',
    content: 'Entwurf erstellen',
    status: 'InProgress',
    members: ['Anna', 'Ben'],
    projectId: 'p1',
  };

  let fixture: ComponentFixture<TaskUpdateComponent>;
  let tasksFacade: jasmine.SpyObj<TasksFacade>;

  beforeEach(async () => {
    tasksFacade = jasmine.createSpyObj<TasksFacade>('TasksFacade', ['updateTask']);

    await TestBed.configureTestingModule({
      imports: [TaskUpdateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: TasksFacade, useValue: tasksFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskUpdateComponent);
  });

  function render({ task: shownTask }: { task?: Task } = { task }): HTMLElement {
    fixture.componentRef.setInput('task', shownTask);
    fixture.componentRef.setInput('projectId', 'p1');
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function field<T extends HTMLInputElement | HTMLTextAreaElement>(element: HTMLElement, placeholder: string): T {
    return element.querySelector(`[placeholder="${placeholder}"]`) as T;
  }

  function enter(element: HTMLElement, placeholder: string, value: string): void {
    const control = field(element, placeholder);
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function button(element: HTMLElement, text: string): HTMLButtonElement {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.modal-footer button')).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function closeModalValues(): boolean[] {
    const values: boolean[] = [];
    fixture.componentInstance.closeModal.subscribe(value => values.push(value));
    return values;
  }

  it('should show the dialog title and the task data in the form', () => {
    const element = render();

    expect(element.querySelector('.modal-title')?.textContent?.trim()).toBe('tasks.button.update');
    expect(field(element, 'tasks.form.title.placeholder').value).toBe('Layout');
    expect(field(element, 'tasks.form.content.placeholder').value).toBe('Entwurf erstellen');
    expect(field(element, 'tasks.form.members.placeholder').value).toBe('Anna, Ben');
  });

  it('should update the task with the edited data keeping its status and close the dialog', () => {
    const element = render();
    const closed = closeModalValues();
    enter(element, 'tasks.form.title.placeholder', 'Layout final');
    enter(element, 'tasks.form.members.placeholder', 'Anna, Ben, Carla');

    button(element, 'general.save').click();

    expect(tasksFacade.updateTask).toHaveBeenCalledOnceWith({
      id: 't1',
      status: 'InProgress',
      title: 'Layout final',
      content: 'Entwurf erstellen',
      members: ['Anna', 'Ben', 'Carla'],
      projectId: 'p1',
    });
    expect(closed).toEqual([true]);
  });

  it('should disable saving when a required field is cleared', () => {
    const element = render();

    enter(element, 'tasks.form.content.placeholder', '');

    expect(button(element, 'general.save').disabled).toBeTrue();
  });

  it('should show an empty form without task', () => {
    const element = render({});

    expect(field(element, 'tasks.form.title.placeholder').value).toBe('');
    expect(button(element, 'general.save').disabled).toBeTrue();
  });

  it('should close the dialog without updating when canceling', () => {
    const element = render();
    const closed = closeModalValues();
    enter(element, 'tasks.form.title.placeholder', 'Layout final');

    button(element, 'general.cancel').click();

    expect(tasksFacade.updateTask).not.toHaveBeenCalled();
    expect(closed).toEqual([true]);
  });
});
