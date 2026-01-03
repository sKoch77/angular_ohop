import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { TasksModel } from '../../../../../../../models/formly/tasks/tasks-formly.model';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-task-form',
  standalone: true,
  templateUrl: './task-form.component.html',
  imports: [CommonModule, ReactiveFormsModule, FormlyModule, MatFormFieldModule, TranslateModule],
})
export class TaskFormComponent implements OnInit {
  @Input() task!: Task | undefined;
  @Input() projectId!: string;
  @Output() closeModal = new EventEmitter<void>();

  taskForm: FormGroup;
  taskModel: TasksModel;
  taskFields!: Array<FormlyFieldConfig>;
  isUpdateMode: boolean = false;

  constructor(private tasksFacade: TasksFacade) {
    this.taskModel = new TasksModel(inject(TranslateService));
    this.taskForm = new FormGroup({});
    this.taskFields = this.taskModel.getFormFields();
  }

  ngOnInit(): void {
    this.isUpdateMode = !!this.task;
    if (this.task) {
      this.taskModel.fullFillModel({ ...this.task, projectId: this.projectId });
    } else {
      this.taskModel.projectId = this.projectId;
    }
    this.taskForm.patchValue(this.taskModel);
  }

  closeFormModal(): void {
    this.closeModal.emit();
  }

  updateTask(): void {
    if (this.task) {
      this.tasksFacade.updateTask(this.taskModel.toTask());
    }
    this.closeFormModal();
  }

  createTask(): void {
    this.tasksFacade.createTask(this.taskModel.toTask());
    this.closeFormModal();
  }
}
