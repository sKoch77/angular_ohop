import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { HttpError } from '../../../models/http-error/http-error.model';
import { Project } from '../../../models/projects/projects.model';

export const loadProjects = createAction('[DB Event Action] Get List of Projects');

export const loadProjectsSuccessful = createAction(
  '[DB Event Action] Get List of Projects Successful',
  payload<{ projects: Project[] }>()
);

export const loadProjectsFail = createAction(
  '[DB Event Action] Get List of Projects Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const createProject = createAction('[DB Event Action] Create Project', payload<{ project: Project }>());

export const createProjectSuccessful = createAction(
  '[DB Event Action] Create Project Successful',
  payload<{ project: Project }>()
);

export const createProjectFail = createAction(
  '[DB Event Action] Create Project Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const updateProject = createAction('[DB Event Action] Update Project', payload<{ project: Project }>());

export const updateProjectSuccessful = createAction(
  '[DB Event Action] Update Project Successful',
  payload<{ project: Project }>()
);

export const updateProjectFail = createAction(
  '[DB Event Action] Update Project Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const deleteProject = createAction('[DB Event Action] Delete Project', payload<{ id: string }>());

export const deleteProjectSuccessful = createAction(
  '[DB Event Action] Delete Project Successful',
  payload<{ id: string }>()
);

export const deleteProjectFail = createAction(
  '[DB Event Action] Delete Project Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);
