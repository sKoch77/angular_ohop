import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Task } from '../../../../../../../models/tasks/tasks.model';

@Component({
  selector: 'app-task-delete',
  standalone: true,
  templateUrl: './task-delete.component.html',
  imports: [CommonModule, TranslateModule],
})
export class TaskDeleteComponent {
  @Input() task!: Task;
  @Output() closeModal = new EventEmitter<void>();

  constructor(private taskFacade: TasksFacade) {}

  closeDeleteModal(): void {
    this.closeModal.emit();
  }

  deleteTask(): void {
    if (this.task?.id) {
      this.taskFacade.deleteTask(this.task.id);
    }
    this.closeDeleteModal();
  }
}
