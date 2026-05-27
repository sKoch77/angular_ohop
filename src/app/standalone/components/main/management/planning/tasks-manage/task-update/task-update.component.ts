import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { TasksModel } from '../../../../../../../models/formly/tasks/tasks-formly.model';
import { Task } from '../../../../../../../models/tasks/tasks.model';

@Component({
  selector: 'app-task-update',
  standalone: true,
  templateUrl: './task-update.component.html',
  styleUrls: ['./task-update.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, FormlyModule, TranslateModule],
})
export class TaskUpdateComponent implements OnInit {
  @Input() task!: Task | undefined;
  @Input() projectId!: string;
  @Output() closeModal = new EventEmitter<boolean>();

  taskForm: FormGroup;
  taskModel: TasksModel;
  taskFields!: Array<FormlyFieldConfig>;

  constructor(private tasksFacade: TasksFacade) {
    this.taskModel = new TasksModel(inject(TranslateService));
    this.taskForm = new FormGroup({});
    this.taskFields = this.taskModel.getFormFields();
  }

  ngOnInit(): void {
    if (this.task) {
      this.taskModel.fullFillModel({ ...this.task, projectId: this.projectId });
    }
    this.taskForm.patchValue(this.taskModel);
  }

  closeFormModal(): void {
    this.closeModal.emit(true);
  }

  updateTask(): void {
    if (this.task) {
      this.tasksFacade.updateTask(this.taskModel.toTask());
    }
    this.closeFormModal();
  }
}
