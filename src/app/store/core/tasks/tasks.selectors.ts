import { createSelector } from '@ngrx/store';
import { taskAdapter, TaskState } from './tasks.reducer';

const getTaskState = (state: { tasks: TaskState }) => {
  return state.tasks;
};

export const { selectAll: getAllTasks, selectEntities } = taskAdapter.getSelectors(getTaskState);

export const getTaskById = (id: string) => createSelector(selectEntities, entities => entities[id]);

export const getTasksByProjectId = (id: string) =>
  createSelector(getAllTasks, tasks => {
    return tasks ? tasks.filter(task => task.projectId === id) : [];
  });
