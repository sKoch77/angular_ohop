import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { TasksModel } from '../../../../../../../models/formly/tasks/tasks-formly.model';

@Component({
  selector: 'app-task-create',
  standalone: true,
  templateUrl: './task-create.component.html',
  styleUrls: ['./task-create.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, FormlyModule, TranslateModule],
})
export class TaskCreateComponent implements OnInit {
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
    this.taskModel.projectId = this.projectId;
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
