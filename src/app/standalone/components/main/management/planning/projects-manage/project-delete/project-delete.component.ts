import { Component, DestroyRef, OnInit, ChangeDetectionStrategy, output, input, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { withLatestFrom } from 'rxjs';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Project } from '../../../../../../../models/projects/projects.model';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-project-delete',
  templateUrl: './project-delete.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslateHtmlPipe, ConfirmDialogComponent],
})
export class ProjectDeleteComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private modalService = inject(NgbModal);
  private projectFacade = inject(ProjectsFacade);
  private taskFacade = inject(TasksFacade);

  readonly projectId = input.required<string>();
  readonly closeModal = output<void>();
  projectTasks: Task[] = [];
  project!: Project;

  ngOnInit(): void {
    const projectId = this.projectId();
    if (projectId) {
      this.projectFacade
        .getProjectById(projectId)
        .pipe(withLatestFrom(this.taskFacade.getTasksByProjectId(projectId)), takeUntilDestroyed(this.destroyRef))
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
