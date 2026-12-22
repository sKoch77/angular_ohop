import { CdkDrag } from '@angular/cdk/drag-drop';

import { Component, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { TaskUpdateComponent } from '../task-update/task-update.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-task-item',
  templateUrl: './task-item.component.html',
  styleUrls: ['./task-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CdkDrag, TranslatePipe, TranslateHtmlPipe, ConfirmDialogComponent, TaskUpdateComponent],
})
export class TaskItemComponent {
  private modalService = inject(NgbModal);
  private tasksFacade = inject(TasksFacade);

  readonly task = input.required<Task>();
  readonly projectId = input.required<string>();

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { centered: true });
  }

  confirmTaskDeletion(confirmed: boolean): void {
    const task = this.task();
    if (confirmed && task?.id) {
      this.tasksFacade.deleteTask(task.id);
    }
    this.modalService.dismissAll();
  }
}
