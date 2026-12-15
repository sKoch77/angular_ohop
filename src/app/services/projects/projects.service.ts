import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Project } from '../../models/projects/projects.model';
import { ProjectsMapper } from '../../models/projects/projects.mapper';
import { ProjectData, ProjectsData } from '../../models/projects/projects.interface';
import { ApiService } from '../api.service';

/**
 * The Project Service is responsible for handling the projects process.
 */
@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private apiService = inject(ApiService);

  /**
   * Get a list of projects stored in the ohop micro service.
   * returns an observable of project data.
   */
  getProjectList(): Observable<Project[]> {
    return this.apiService.get<ProjectsData>('/projects').pipe(map(projects => ProjectsMapper.mapCollection(projects)));
  }

  /**
   * Creation of a project which is stored in the ohop micro service.
   * returns an observable of created project data.
   */
  createProject(project: Project): Observable<Project> {
    return this.apiService
      .post<ProjectData>('/projects', project)
      .pipe(map(projectData => ProjectsMapper.fromProjectData(projectData)));
  }

  /**
   * Update data of a project which is stored in the ohop micro service.
   * returns an observable of updated project data.
   */
  updateProject(project: Project): Observable<Project> {
    return this.apiService
      .patch<ProjectData>('/projects/'.concat(project.id), project)
      .pipe(map(projectData => ProjectsMapper.fromProjectData(projectData)));
  }

  /**
   * Delete project by given id stored in the ohop micro service.
   * returns an observable of deleted project id.
   */
  deleteProject(id: string): Observable<string> {
    return this.apiService.delete<string>('/projects/'.concat(id));
  }
}
