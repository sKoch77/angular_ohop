import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { withLatestFrom } from 'rxjs';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Project } from '../../../../../../../models/projects/projects.model';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-project-delete',
  standalone: true,
  templateUrl: './project-delete.component.html',
  imports: [CommonModule, TranslateModule, ConfirmDialogComponent],
})
export class ProjectDeleteComponent implements OnInit {
  @Input() projectId!: string;
  @Output() closeModal = new EventEmitter<void>();
  projectTasks: Task[] = [];
  project!: Project;

  constructor(
    private destroyRef: DestroyRef,
    private modalService: NgbModal,
    private projectFacade: ProjectsFacade,
    private taskFacade: TasksFacade
  ) {}

  ngOnInit(): void {
    if (this.projectId) {
      this.projectFacade
        .getProjectById(this.projectId)
        .pipe(withLatestFrom(this.taskFacade.getTasksByProjectId(this.projectId)), takeUntilDestroyed(this.destroyRef))
        .subscribe(([project, tasks]) => {
          this.projectTasks = tasks;
          if (project) {
            this.project = project;
          }
        });
    }
  }

  closeDeleteModal(): void {
    this.closeModal.emit();
  }

  deleteProject(): void {
    if (this.projectTasks.length > 0) {
      this.projectFacade.deleteProject(
        this.project.id,
        this.projectTasks.map(task => task.id)
      );
    } else {
      this.projectFacade.deleteProject(this.project.id);
    }
    this.closeDeleteModal();
  }

  confirmProjectDeletion(confirmed: boolean): void {
    if (confirmed && this.project?.id) {
      this.deleteProject();
    }
    this.modalService.dismissAll();
  }
}
