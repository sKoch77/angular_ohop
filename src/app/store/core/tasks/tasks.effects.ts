import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, mergeMap } from 'rxjs/operators';
import { mapErrorToAction } from '../../../utils/operators';

import { successMessage } from '../messages';
import { TasksService } from '../../../services/tasks/tasks.service';
import {
  createTask,
  createTaskFail,
  createTaskSuccessful,
  deleteAllProjectTaskFail,
  deleteAllProjectTasks,
  deleteAllProjectTaskSuccessful,
  deleteTask,
  deleteTaskFail,
  deleteTaskSuccessful,
  loadTasks,
  loadTasksFail,
  loadTasksSuccessful,
  updateTask,
  updateTaskFail,
  updateTaskSuccessful,
} from './tasks.actions';

@Injectable()
export class TasksEffects {
  private actions$ = inject(Actions);
  private tasksService = inject(TasksService);

  getTaskList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTasks),
      map(data => data.payload),
      switchMap(({ projectId }) =>
        this.tasksService.getTaskList(projectId).pipe(
          map(tasks => loadTasksSuccessful({ tasks })),
          mapErrorToAction(loadTasksFail)
        )
      )
    )
  );

  createTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createTask),
      map(data => data.payload),
      switchMap(payload =>
        this.tasksService.createTask(payload.task).pipe(
          mergeMap(task => [createTaskSuccessful({ task }), successMessage({ message: 'tasks.create.success' })]),
          mapErrorToAction(createTaskFail)
        )
      )
    )
  );

  updateTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateTask),
      map(data => data.payload),
      switchMap(payload =>
        this.tasksService.updateTask(payload.task).pipe(
          mergeMap(task => [updateTaskSuccessful({ task }), successMessage({ message: 'tasks.update.success' })]),
          mapErrorToAction(updateTaskFail)
        )
      )
    )
  );

  deleteTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteTask),
      map(data => data.payload),
      switchMap(payload =>
        this.tasksService.deleteTask(payload.id).pipe(
          mergeMap(() => [
            deleteTaskSuccessful({ id: payload.id }),
            successMessage({ message: 'tasks.delete.success' }),
          ]),
          mapErrorToAction(deleteTaskFail)
        )
      )
    )
  );

  deleteProjectTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteAllProjectTasks),
      map(data => data.payload),
      switchMap(payload =>
        this.tasksService.deleteAllTasks(payload.tasksIds).pipe(
          mergeMap(() => [
            deleteAllProjectTaskSuccessful({ projectId: payload.id }),
            successMessage({ message: 'tasks.delete-all.success' }),
          ]),
          mapErrorToAction(deleteAllProjectTaskFail)
        )
      )
    )
  );
}
