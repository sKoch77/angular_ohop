import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { HttpError } from '../../../models/http-error/http-error.model';
import { Task } from '../../../models/tasks/tasks.model';

export const loadAllTasks = createAction('[DB Event Action] Get List of All Tasks');

export const loadTasks = createAction(
  '[DB Event Action] Get List of all Project Tasks',
  payload<{ projectId: string }>()
);

export const loadTasksSuccessful = createAction(
  '[DB Event Action] Get List of Tasks Successful',
  payload<{ tasks: Task[] }>()
);

export const loadTasksFail = createAction(
  '[DB Event Action] Get List of Tasks Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const createTask = createAction('[DB Event Action] Create Task', payload<{ task: Task }>());

export const createTaskSuccessful = createAction('[DB Event Action] Create Task Successful', payload<{ task: Task }>());

export const createTaskFail = createAction('[DB Event Action] Create Task Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const updateTask = createAction('[DB Event Action] Update Task', payload<{ task: Task }>());

export const updateTaskSuccessful = createAction('[DB Event Action] Update Task Successful', payload<{ task: Task }>());

export const updateTaskFail = createAction('[DB Event Action] Update Task Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const deleteTask = createAction('[DB Event Action] Delete Task', payload<{ id: string }>());

export const deleteTaskSuccessful = createAction('[DB Event Action] Delete Task Successful', payload<{ id: string }>());

export const deleteTaskFail = createAction('[DB Event Action] Delete Task Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const deleteAllProjectTasks = createAction(
  '[DB Event Action] Delete All Tasks of a Project',
  payload<{ id: string; tasksIds: string[] }>()
);

export const deleteAllProjectTaskSuccessful = createAction(
  '[DB Event Action] Delete All Tasks of a Project Successful',
  payload<{ projectId: string }>()
);

export const deleteAllProjectTaskFail = createAction(
  '[DB Event Action] Delete All Tasks of a Project Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);
