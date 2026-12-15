import { select, Store } from '@ngrx/store';
import { TaskState } from '../../store/core/tasks/tasks.reducer';
import { Injectable, inject } from '@angular/core';
import { getAllTasks, getTaskById, getTasksByProjectId } from '../../store/core/tasks/tasks.selectors';
import { Task } from '../../models/tasks/tasks.model';
import { loadTasks, createTask, updateTask, deleteTask, loadAllTasks } from '../../store/core/tasks';

@Injectable({ providedIn: 'root' })
export class TasksFacade {
  private store = inject<Store<{ tasks: TaskState }>>(Store);

  tasks$ = this.store.pipe(select(getAllTasks));

  loadAllTasks() {
    this.store.dispatch(loadAllTasks());
  }

  loadTasks(projectId: string) {
    this.store.dispatch(loadTasks({ projectId }));
  }

  getTaskById(id: string) {
    return this.store.pipe(select(getTaskById(id)));
  }

  getTasksByProjectId(id: string) {
    return this.store.pipe(select(getTasksByProjectId(id)));
  }

  createTask(task: Task) {
    this.store.dispatch(createTask({ task: task }));
  }

  updateTask(task: Task) {
    this.store.dispatch(updateTask({ task: task }));
  }

  deleteTask(id: string) {
    this.store.dispatch(deleteTask({ id: id }));
  }
}
