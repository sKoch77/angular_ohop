import { Component, inject, OnInit, ChangeDetectionStrategy, output, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { TasksModel } from '../../../../../../../models/formly/tasks/tasks-formly.model';

@Component({
  selector: 'app-task-create',
  templateUrl: './task-create.component.html',
  styleUrls: ['./task-create.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ReactiveFormsModule, FormlyModule, TranslatePipe],
})
export class TaskCreateComponent implements OnInit {
  private tasksFacade = inject(TasksFacade);

  readonly projectId = input.required<string>();
  readonly closeModal = output<boolean>();

  taskForm: FormGroup;
  taskModel: TasksModel;
  taskFields!: Array<FormlyFieldConfig>;

  constructor() {
    this.taskModel = new TasksModel();
    this.taskForm = new FormGroup({});
    this.taskFields = this.taskModel.getFormFields();
  }

  ngOnInit(): void {
    this.taskModel.projectId = this.projectId();
    this.taskForm.patchValue(this.taskModel);
  }

  closeFormModal(): void {
    this.closeModal.emit(true);
  }

  createTask(): void {
    if (this.taskForm.valid) {
      this.tasksFacade.createTask(this.taskModel.toTask());
    }
    this.closeFormModal();
  }
}
