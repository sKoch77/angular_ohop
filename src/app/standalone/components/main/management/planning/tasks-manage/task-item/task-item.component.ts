import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { CommonModule } from '@angular/common';
import { CdkDrag } from '@angular/cdk/drag-drop';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-task-item',
  standalone: true,
  templateUrl: './task-item.component.html',
  imports: [CdkDrag, CommonModule, TranslateModule],
})
export class TaskItemComponent {
  @Input() task!: Task;
  @Output() update = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<Task>();

  openFormModal() {
    this.update.emit(this.task);
  }

  openDeleteModal() {
    this.delete.emit(this.task);
  }
}
