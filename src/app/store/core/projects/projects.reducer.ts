import { createReducer, on } from '@ngrx/store';

import { createEntityAdapter, EntityState } from '@ngrx/entity';
import {
  createProjectSuccessful,
  deleteProjectSuccessful,
  loadProjectsFail,
  loadProjectsSuccessful,
  updateProjectSuccessful,
} from './projects.actions';
import { Project } from '../../../models/projects/projects.model';

export const projectAdapter = createEntityAdapter<Project>({
  selectId: project => project.id,
});

export type ProjectState = EntityState<Project>;

export const initialState: ProjectState = projectAdapter.getInitialState({});

export const projectReducer = createReducer(
  initialState,
  on(
    loadProjectsFail,
    (state): ProjectState => ({
      ...state,
    })
  ),
  on(loadProjectsSuccessful, (state, action): ProjectState => {
    const data = action.payload.projects as Project[];
    return projectAdapter.setAll(data, state);
  }),
  on(createProjectSuccessful, (state, action): ProjectState => {
    const data = action.payload.project;
    return projectAdapter.setOne(data, state);
  }),
  on(updateProjectSuccessful, (state, action): ProjectState => {
    const data = action.payload.project;
    return projectAdapter.upsertOne(data, state);
  }),
  on(deleteProjectSuccessful, (state, action): ProjectState => {
    const id = action.payload.id;
    return projectAdapter.removeOne(id, state);
  })
);
