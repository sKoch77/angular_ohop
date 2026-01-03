import { createSelector } from '@ngrx/store';
import { projectAdapter, ProjectState } from './projects.reducer';

const getProjectState = (state: { projects: ProjectState }) => {
  return state.projects;
};

export const { selectAll: getAllProjects, selectEntities } = projectAdapter.getSelectors(getProjectState);

export const getProjectById = (id: string) => createSelector(selectEntities, entities => entities[id]);
