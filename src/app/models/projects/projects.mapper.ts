import { ProjectData, ProjectsData } from './projects.interface';
import { Project } from './projects.model';

export class ProjectsMapper {
  static mapCollection(response: ProjectsData): Project[] {
    return response.data;
  }

  static fromProjectData(projectData: ProjectData): Project {
    return projectData.data;
  }

  static toProject(project: Project): ProjectData {
    return {
      data: project,
    };
  }
}
