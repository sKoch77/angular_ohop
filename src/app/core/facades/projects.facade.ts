import { select, Store } from '@ngrx/store';
import { Injectable, inject } from '@angular/core';
import { ProjectState } from '../../store/core/projects/projects.reducer';
import {
  createProject,
  deleteProject,
  getAllProjects,
  getProjectById,
  loadProjects,
  updateProject,
} from '../../store/core/projects';
import { Project } from '../../models/projects/projects.model';
import { deleteAllProjectTasks } from '../../store/core/tasks';

@Injectable({ providedIn: 'root' })
export class ProjectsFacade {
  private store = inject<Store<{ projects: ProjectState }>>(Store);

  projects$ = this.store.pipe(select(getAllProjects));

  loadProjects() {
    this.store.dispatch(loadProjects());
  }

  getProjectById(id: string) {
    return this.store.pipe(select(getProjectById(id)));
  }

  createProject(project: Project) {
    this.store.dispatch(createProject({ project }));
  }

  updateProject(project: Project) {
    this.store.dispatch(updateProject({ project }));
  }

  deleteProject(id: string, tasksIds?: string[]) {
    if (tasksIds && tasksIds.length > 0) {
      this.store.dispatch(deleteAllProjectTasks({ id, tasksIds }));
    } else {
      this.store.dispatch(deleteProject({ id }));
    }
  }
}
