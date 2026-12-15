import { CdkDragDrop, CdkDropList, transferArrayItem } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbModal, NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Project } from '../../../../../../../models/projects/projects.model';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { ProjectNotesComponent } from '../../projects-manage/project-notes/project-notes.component';
import { TaskCreateComponent } from '../task-create/task-create.component';
import { TaskItemComponent } from '../task-item/task-item.component';

@Component({
  selector: 'app-task-board',
  templateUrl: './task-board.component.html',
  styleUrls: ['./task-board.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CdkDropList, CommonModule, TranslatePipe, TaskCreateComponent, TaskItemComponent, ProjectNotesComponent],
})
export class TaskBoardComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private modalService = inject(NgbModal);
  private offcanvasService = inject(NgbOffcanvas);
  private tasksFacade = inject(TasksFacade);

  readonly tasks$ = input.required<Observable<Task[]>>();
  readonly project = input.required<Project>();
  newTasks!: Task[];
  inProgressTasks!: Task[];
  resolvedTasks!: Task[];
  allTasksCount$!: Observable<number>;
  activeTasksCount$!: Observable<number>;
  resolvedTasksCount$!: Observable<number>;

  ngOnInit(): void {
    this.tasks$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(tasks => {
        this.newTasks = tasks ? tasks.filter(task => task.status === 'New') : [];
        this.inProgressTasks = tasks ? tasks.filter(task => task.status === 'InProgress') : [];
        this.resolvedTasks = tasks ? tasks.filter(task => task.status === 'Resolved') : [];
      });
    this.allTasksCount$ = this.tasks$().pipe(map(tasks => (tasks.length ? tasks.length : 0)));
    this.activeTasksCount$ = this.tasks$().pipe(
      map(tasks => tasks.filter(task => task.status === 'InProgress').length)
    );
    this.resolvedTasksCount$ = this.tasks$().pipe(
      map(tasks => tasks.filter(task => task.status === 'Resolved').length)
    );
  }

  drop(event: CdkDragDrop<Task[]>) {
    transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    const task = event.container.data[event.currentIndex];
    if (task) {
      this.tasksFacade.updateTask({ ...task, status: event.container.id as Task['status'] });
    }
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' });
  }

  openNotes(content: TemplateRef<unknown>) {
    this.offcanvasService.open(content, { position: 'end', scroll: true, panelClass: 'w-50' });
  }

  closeNotesModal(): void {
    this.offcanvasService.dismiss();
  }
}
