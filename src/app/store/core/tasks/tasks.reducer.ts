import { createReducer, on } from '@ngrx/store';

import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { Task } from '../../../models/tasks/tasks.model';
import {
  createTaskSuccessful,
  deleteTaskSuccessful,
  loadTasksFail,
  loadTasksSuccessful,
  updateTaskSuccessful,
} from './tasks.actions';

export const taskAdapter = createEntityAdapter<Task>({
  selectId: task => task.id,
});

export type TaskState = EntityState<Task>;

export const initialState: TaskState = taskAdapter.getInitialState({});

export const taskReducer = createReducer(
  initialState,
  on(
    loadTasksFail,
    (state): TaskState => ({
      ...state,
    })
  ),
  on(loadTasksSuccessful, (state, action): TaskState => {
    const data = action.payload.tasks as Task[];
    return taskAdapter.setAll(data, state);
  }),
  on(createTaskSuccessful, (state, action): TaskState => {
    const taskData = action.payload.task;
    return taskAdapter.setOne(taskData, state);
  }),
  on(updateTaskSuccessful, (state, action): TaskState => {
    const taskData = action.payload.task;
    return taskAdapter.upsertOne(taskData, state);
  }),
  on(deleteTaskSuccessful, (state, action): TaskState => {
    const id = action.payload.id;
    return taskAdapter.removeOne(id, state);
  })
);
