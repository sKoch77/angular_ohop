import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { Project } from '../../models/projects/projects.model';
import { ApiService } from '../api.service';
import { ProjectsService } from './projects.service';

describe('ProjectsService', () => {
  const project: Project = { id: 'project-1', title: 'Regatta 2027', notes: 'Planung starten' };

  let service: ProjectsService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    apiService = jasmine.createSpyObj<ApiService>('ApiService', ['get', 'post', 'patch', 'delete']);

    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: apiService }],
    });

    service = TestBed.inject(ProjectsService);
  });

  it('should load all projects', async () => {
    const second: Project = { id: 'project-2', title: 'Helferfest' };
    apiService.get.and.returnValue(of({ data: [project, second] }));

    expect(await firstValueFrom(service.getProjectList())).toEqual([project, second]);
    expect(apiService.get).toHaveBeenCalledOnceWith('/projects');
  });

  it('should create a project and return the created project', async () => {
    apiService.post.and.returnValue(of({ data: project }));

    expect(await firstValueFrom(service.createProject(project))).toEqual(project);
    expect(apiService.post).toHaveBeenCalledOnceWith('/projects', project);
  });

  it('should update a project via its id and return the updated project', async () => {
    const updated: Project = { ...project, title: 'Regatta 2028' };
    apiService.patch.and.returnValue(of({ data: updated }));

    expect(await firstValueFrom(service.updateProject(updated))).toEqual(updated);
    expect(apiService.patch).toHaveBeenCalledOnceWith('/projects/project-1', updated);
  });

  it('should delete a project by id', async () => {
    apiService.delete.and.returnValue(of('project-1'));

    expect(await firstValueFrom(service.deleteProject('project-1'))).toBe('project-1');
    expect(apiService.delete).toHaveBeenCalledOnceWith('/projects/project-1');
  });
});
