import { CdkDrag } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, Input, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { TaskUpdateComponent } from '../task-update/task-update.component';

@Component({
  selector: 'app-task-item',
  standalone: true,
  templateUrl: './task-item.component.html',
  styleUrls: ['./task-item.component.scss'],
  imports: [CdkDrag, CommonModule, TranslateModule, ConfirmDialogComponent, TaskUpdateComponent],
})
export class TaskItemComponent {
  @Input() task!: Task;
  @Input() projectId!: string;

  constructor(
    private modalService: NgbModal,
    private tasksFacade: TasksFacade
  ) {}

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { centered: true });
  }

  confirmTaskDeletion(confirmed: boolean): void {
    if (confirmed && this.task?.id) {
      this.tasksFacade.deleteTask(this.task.id);
    }
    this.modalService.dismissAll();
  }
}
