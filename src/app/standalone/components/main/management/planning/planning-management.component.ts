import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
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
  templateUrl: './planning-management.component.html',
  styleUrls: ['./planning-management.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    TranslatePipe,
    TaskBoardComponent,
    ProjectDeleteComponent,
    PageHeaderComponent,
    PageSectionComponent,
    ProjectCreateComponent,
  ],
})
export class PlanningManagementComponent implements OnInit {
  private modalService = inject(NgbModal);
  private projectFacade = inject(ProjectsFacade);
  private tasksFacade = inject(TasksFacade);

  projects$!: Observable<Project[]>;
  tasks$!: Observable<Task[]>;
  createProjectVisible = false;
  selectedProjectId!: string;
  selectedProject$!: Observable<Project | undefined>;

  constructor() {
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
