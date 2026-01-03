import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TasksFacade } from '../../../../../../../core/facades/tasks.facade';
import { Task } from '../../../../../../../models/tasks/tasks.model';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Project } from '../../../../../../../models/projects/projects.model';
import { withLatestFrom } from 'rxjs';

@Component({
  selector: 'app-project-delete',
  standalone: true,
  templateUrl: './project-delete.component.html',
  imports: [CommonModule, TranslateModule],
})
export class ProjectDeleteComponent implements OnInit {
  @Input() projectId!: string;
  @Output() closeModal = new EventEmitter<void>();
  projectTasks: Task[] = [];
  project!: Project;

  constructor(
    private destroyRef: DestroyRef,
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
}
