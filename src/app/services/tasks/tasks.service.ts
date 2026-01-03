import { Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { Task } from '../../models/tasks/tasks.model';
import { TasksMapper } from '../../models/tasks/tasks.mapper';
import { TaskData, TasksData } from '../../models/tasks/tasks.interface';
import { ApiService } from '../api.service';
import { HttpParams } from '@angular/common/http';

/**
 * The Task Service is responsible for handling the task process.
 */
@Injectable({ providedIn: 'root' })
export class TasksService {
  constructor(private apiService: ApiService) {}

  /**
   * Get a list of tasks for given project stored in the ohop micro service.
   * returns an observable of task data.
   */
  getTaskList(projectId: string): Observable<Task[]> {
    return this.apiService
      .get<TasksData>('/tasks', { params: new HttpParams().set('projectId', projectId) })
      .pipe(map(tasks => TasksMapper.mapCollection(tasks)));
  }

  /**
   * Creation of a tasks which is stored in the ohop micro service.
   * returns an observable of created task data.
   */
  createTask(task: Task): Observable<Task> {
    return this.apiService.post<TaskData>('/tasks', task).pipe(map(taskData => TasksMapper.fromTaskData(taskData)));
  }

  /**
   * Update data of a task which is stored in the ohop micro service.
   * returns an observable of updated task data.
   */
  updateTask(task: Task): Observable<Task> {
    return this.apiService
      .patch<TaskData>('/tasks/'.concat(task.id), task)
      .pipe(map(taskData => TasksMapper.fromTaskData(taskData)));
  }

  /**
   * Delete task by given id stored in the ohop micro service.
   * returns an observable of deleted task id.
   */
  deleteTask(id: string): Observable<string> {
    return this.apiService.delete<string>('/tasks/'.concat(id));
  }

  /**
   * Delete a list of tasks by given ids stored in the ohop micro service.
   * returns an observable of deleted task ids.
   */
  deleteAllTasks(ids: string[]): Observable<string[]> {
    const deleteObservables = ids.map(id => this.deleteTask(id));
    return new Observable<string[]>(subscriber => {
      forkJoin(deleteObservables).subscribe({
        next: results => {
          subscriber.next(results);
          subscriber.complete();
        },
        error: err => {
          subscriber.error(err);
        },
      });
    });
  }
}
