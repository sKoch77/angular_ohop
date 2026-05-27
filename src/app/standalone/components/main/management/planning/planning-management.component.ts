import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyModule } from '@ngx-formly/core';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { ProjectsFacade } from '../../../../../core/facades/projects.facade';
import { TasksFacade } from '../../../../../core/facades/tasks.facade';
import { Project } from '../../../../../models/projects/projects.model';
import { Task } from '../../../../../models/tasks/tasks.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { ProjectCreateComponent } from './projects-manage/project-create/project-create.component';
import { ProjectDeleteComponent } from './projects-manage/project-delete/project-delete.component';
import { TaskBoardComponent } from './tasks-manage/task-board/task-board.component';

@Component({
  selector: 'app-planning-management',
  standalone: true,
  templateUrl: './planning-management.component.html',
  styleUrls: ['./planning-management.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    FormlyModule,
    TaskBoardComponent,
    ProjectDeleteComponent,
    PageHeaderComponent,
    PageSectionComponent,
    ProjectCreateComponent,
  ],
})
export class PlanningManagementComponent implements OnInit {
  projects$!: Observable<Project[]>;
  tasks$!: Observable<Task[]>;
  createProjectVisible = false;
  selectedProjectId!: string;
  selectedProject$!: Observable<Project | undefined>;

  constructor(
    private modalService: NgbModal,
    private projectFacade: ProjectsFacade,
    private tasksFacade: TasksFacade
  ) {
    this.projectFacade.loadProjects();
    this.tasksFacade.loadAllTasks();
  }
  ngOnInit(): void {
    this.projects$ = this.projectFacade.projects$;
    this.tasks$ = this.tasksFacade.tasks$;
  }

  selectProject(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedProjectId = selectElement.value;
    this.selectedProject$ = this.projectFacade.getProjectById(this.selectedProjectId);
    this.tasksFacade.loadTasks(this.selectedProjectId);
  }

  toggleCreateProjectComponent(): void {
    this.createProjectVisible = !this.createProjectVisible;
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { centered: true });
  }

  closeDeleteModal(): void {
    this.modalService.dismissAll();
    this.selectedProjectId = '';
  }
}
