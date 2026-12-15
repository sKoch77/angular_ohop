import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, mergeMap } from 'rxjs/operators';
import { mapErrorToAction } from '../../../utils/operators';

import { successMessage } from '../messages';
import {
  createProject,
  createProjectFail,
  createProjectSuccessful,
  deleteProject,
  deleteProjectFail,
  deleteProjectSuccessful,
  loadProjects,
  loadProjectsFail,
  loadProjectsSuccessful,
  updateProject,
  updateProjectFail,
  updateProjectSuccessful,
} from './projects.actions';
import { ProjectsService } from '../../../services/projects/projects.service';
import { TasksService } from '../../../services/tasks/tasks.service';
import { deleteAllProjectTaskSuccessful } from '../tasks';

@Injectable()
export class ProjectsEffects {
  private actions$ = inject(Actions);
  private projectsService = inject(ProjectsService);
  private tasksService = inject(TasksService);

  getProjectsList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadProjects),
      switchMap(() =>
        this.projectsService.getProjectList().pipe(
          map(projects => loadProjectsSuccessful({ projects })),
          mapErrorToAction(loadProjectsFail)
        )
      )
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createProject),
      map(data => data.payload),
      switchMap(payload =>
        this.projectsService.createProject(payload.project).pipe(
          mergeMap(project => [
            createProjectSuccessful({ project }),
            successMessage({ message: 'projects.create.success' }),
          ]),
          mapErrorToAction(createProjectFail)
        )
      )
    )
  );

  updateProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateProject),
      map(data => data.payload),
      switchMap(payload =>
        this.projectsService.updateProject(payload.project).pipe(
          mergeMap(project => [
            updateProjectSuccessful({ project }),
            successMessage({ message: 'projects.update.success' }),
          ]),
          mapErrorToAction(updateProjectFail)
        )
      )
    )
  );

  deleteProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteAllProjectTaskSuccessful, deleteProject),
      map(data => ('projectId' in data.payload ? data.payload.projectId : data.payload.id)),
      switchMap(id =>
        this.projectsService.deleteProject(id).pipe(
          mergeMap(() => [deleteProjectSuccessful({ id }), successMessage({ message: 'projects.delete.success' })]),
          mapErrorToAction(deleteProjectFail)
        )
      )
    )
  );
}
