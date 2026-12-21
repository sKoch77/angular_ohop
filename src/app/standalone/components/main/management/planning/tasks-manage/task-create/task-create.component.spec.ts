import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { TaskCreateComponent } from './task-create.component';

describe('TaskCreateComponent', () => {
  let fixture: ComponentFixture<TaskCreateComponent>;
  let tasksFacade: jasmine.SpyObj<TasksFacade>;

  beforeEach(async () => {
    tasksFacade = jasmine.createSpyObj<TasksFacade>('TasksFacade', ['createTask']);

    await TestBed.configureTestingModule({
      imports: [TaskCreateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: TasksFacade, useValue: tasksFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCreateComponent);
    fixture.componentRef.setInput('projectId', 'p1');
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function field<T extends HTMLInputElement | HTMLTextAreaElement>(placeholder: string): T {
    return element().querySelector(`[placeholder="${placeholder}"]`) as T;
  }

  function enter(placeholder: string, value: string): void {
    const control = field(placeholder);
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function fillForm(): void {
    enter('tasks.form.title.placeholder', 'Layout');
    enter('tasks.form.content.placeholder', 'Entwurf erstellen');
    enter('tasks.form.members.placeholder', 'Anna, Ben');
  }

  function button(text: string): HTMLButtonElement {
    return Array.from(element().querySelectorAll<HTMLButtonElement>('.modal-footer button')).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function closeModalValues(): boolean[] {
    const values: boolean[] = [];
    fixture.componentInstance.closeModal.subscribe(value => values.push(value));
    return values;
  }

  it('should show the dialog title and the empty task fields', () => {
    expect(element().querySelector('.modal-title')?.textContent?.trim()).toBe('tasks.create.title');
    expect(field<HTMLInputElement>('tasks.form.title.placeholder').value).toBe('');
    expect(field<HTMLTextAreaElement>('tasks.form.content.placeholder').tagName).toBe('TEXTAREA');
    expect(field<HTMLInputElement>('tasks.form.members.placeholder').value).toBe('');
  });

  it('should disable saving until all required fields are filled', () => {
    expect(button('general.save').disabled).toBeTrue();

    enter('tasks.form.title.placeholder', 'Layout');
    enter('tasks.form.content.placeholder', 'Entwurf erstellen');

    expect(button('general.save').disabled).toBeTrue();

    enter('tasks.form.members.placeholder', 'Anna');

    expect(button('general.save').disabled).toBeFalse();
  });

  it('should create a new task for the project and close the dialog', () => {
    const closed = closeModalValues();
    fillForm();

    button('general.save').click();

    expect(tasksFacade.createTask).toHaveBeenCalledOnceWith({
      id: '',
      status: 'New',
      title: 'Layout',
      content: 'Entwurf erstellen',
      members: ['Anna', 'Ben'],
      projectId: 'p1',
    });
    expect(closed).toEqual([true]);
  });

  it('should close the dialog without creating a task when canceling', () => {
    const closed = closeModalValues();
    fillForm();

    button('general.cancel').click();

    expect(tasksFacade.createTask).not.toHaveBeenCalled();
    expect(closed).toEqual([true]);
  });
});
