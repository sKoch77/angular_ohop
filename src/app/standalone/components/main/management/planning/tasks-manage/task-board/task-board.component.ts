import { CdkDropList, CdkDragDrop, transferArrayItem } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef, Input, DestroyRef } from '@angular/core';
import { NgbModal, NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { TaskDeleteComponent } from '../task-delete/task-delete.component';
import { TaskFormComponent } from '../task-form/task-form.component';
import { TaskItemComponent } from '../task-item/task-item.component';
import { ProjectNotesComponent } from '../../projects-manage/project-notes/project-notes.component';
import { map, Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Project } from '../../../../../../../models/projects/projects.model';

@Component({
  selector: 'app-task-board',
  standalone: true,
  templateUrl: './task-board.component.html',
  styleUrls: ['./task-board.component.scss'],
  imports: [
    CdkDropList,
    CommonModule,
    TranslateModule,
    TaskDeleteComponent,
    TaskFormComponent,
    TaskItemComponent,
    ProjectNotesComponent,
  ],
})
export class TaskBoardComponent implements OnInit {
  @Input() tasks$!: Observable<Task[]>;
  @Input() project!: Project;
  selectedTask?: Task;
  newTasks!: Task[];
  inProgressTasks!: Task[];
  resolvedTasks!: Task[];

  constructor(
    private destroyRef: DestroyRef,
    private modalService: NgbModal,
    private offcanvasService: NgbOffcanvas,
    private tasksFacade: TasksFacade
  ) {}

  ngOnInit(): void {
    this.tasks$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(tasks => {
      this.newTasks = tasks ? tasks.filter(task => task.status === 'New') : [];
      this.inProgressTasks = tasks ? tasks.filter(task => task.status === 'InProgress') : [];
      this.resolvedTasks = tasks ? tasks.filter(task => task.status === 'Resolved') : [];
    });
  }

  getAllTasks(): Observable<number> {
    return this.tasks$.pipe(map(tasks => (tasks.length ? tasks.length : 0)));
  }

  getActiveTasks(): Observable<number> {
    return this.tasks$.pipe(map(tasks => tasks.filter(task => task.status === 'InProgress').length));
  }

  getResolvedTasks(): Observable<number> {
    return this.tasks$.pipe(map(tasks => tasks.filter(task => task.status === 'Resolved').length));
  }

  drop(event: CdkDragDrop<Task[]>) {
    transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    const task = event.container.data[event.currentIndex];
    if (task) {
      this.tasksFacade.updateTask({ ...task, status: event.container.id as Task['status'] });
    }
  }

  open(content: TemplateRef<unknown>, task?: Task): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' });
    this.selectedTask = task;
  }

  openNotes(content: TemplateRef<unknown>) {
    this.offcanvasService.open(content, { position: 'end', scroll: true, panelClass: 'w-50' });
  }

  closeNotesModal(): void {
    this.offcanvasService.dismiss();
  }
}
