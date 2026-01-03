import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, TemplateRef } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../core/facades/tasks.facade';
import { ProjectsFacade } from '../../../../../core/facades/projects.facade';
import { Observable } from 'rxjs';
import { Project } from '../../../../../models/projects/projects.model';
import { TaskBoardComponent } from './tasks-manage/task-board/task-board.component';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { ProjectsModel } from '../../../../../models/formly/projects/projects-formly.model';
import { ProjectDeleteComponent } from './projects-manage/project-delete/project-delete.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Task } from '../../../../../models/tasks/tasks.model';
import { ConfirmDialogNewComponent } from '../../../general/confirm-dialog/confirm-dialog-new.component';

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
    ConfirmDialogNewComponent,
    TaskBoardComponent,
    ProjectDeleteComponent,
  ],
})
export class PlanningManagementComponent implements OnInit {
  projects$!: Observable<Project[]>;
  tasks$!: Observable<Task[]>;
  projectForm: FormGroup;
  projectModel: ProjectsModel;
  projectFields!: Array<FormlyFieldConfig>;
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
    this.projectModel = new ProjectsModel(inject(TranslateService));
    this.projectForm = new FormGroup({});
    this.projectFields = this.projectModel.getFormFields();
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
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
    }
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' });
  }

  closeDeleteModal(): void {
    this.modalService.dismissAll();
    this.selectedProjectId = '';
  }

  submit(confirmed: boolean) {
    if (confirmed) {
      this.projectFacade.createProject(this.projectModel.toProject());
      this.projectForm.reset();
      this.toggleCreateProjectComponent();
    }
    this.modalService.dismissAll();
  }
}
