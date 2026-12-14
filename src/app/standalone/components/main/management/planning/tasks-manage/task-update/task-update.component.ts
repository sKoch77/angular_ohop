import { Component, inject, OnInit, ChangeDetectionStrategy, output, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { TasksModel } from '../../../../../../../models/formly/tasks/tasks-formly.model';
import { Task } from '../../../../../../../models/tasks/tasks.model';

@Component({
  selector: 'app-task-update',
  templateUrl: './task-update.component.html',
  styleUrls: ['./task-update.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ReactiveFormsModule, FormlyModule, TranslatePipe],
})
export class TaskUpdateComponent implements OnInit {
  readonly task = input.required<Task | undefined>();
  readonly projectId = input.required<string>();
  readonly closeModal = output<boolean>();

  taskForm: FormGroup;
  taskModel: TasksModel;
  taskFields!: Array<FormlyFieldConfig>;

  constructor(private tasksFacade: TasksFacade) {
    this.taskModel = new TasksModel(inject(TranslateService));
    this.taskForm = new FormGroup({});
    this.taskFields = this.taskModel.getFormFields();
  }

  ngOnInit(): void {
    const task = this.task();
    if (task) {
      this.taskModel.fullFillModel({ ...task, projectId: this.projectId() });
    }
    this.taskForm.patchValue(this.taskModel);
  }

  closeFormModal(): void {
    this.closeModal.emit(true);
  }

  updateTask(): void {
    if (this.task()) {
      this.tasksFacade.updateTask(this.taskModel.toTask());
    }
    this.closeFormModal();
  }
}
