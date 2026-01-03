import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { Project } from '../../../../../../../models/projects/projects.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';

@Component({
  selector: 'app-project-notes',
  standalone: true,
  templateUrl: './project-notes.component.html',
  imports: [CommonModule, TranslateModule, FormsModule, ReactiveFormsModule, FormlyModule],
})
export class ProjectNotesComponent implements OnInit {
  @Input() projectId!: string;
  @Output() closeModal = new EventEmitter<void>();
  project!: Project;
  fields = [
    {
      key: 'notes',
      type: 'textarea',
      className: 'col-12',
      props: {
        label: this.getTranslation('projects.form.notes.label'),
        placeholder: this.getTranslation('projects.form.notes.placeholder'),
        required: true,
        rows: 30,
      },
    },
  ];

  projectForm!: FormGroup;
  projectFormlyModel!: { title: string; notes: string };
  projectFormFields!: Array<FormlyFieldConfig>;

  constructor(
    private destroyRef: DestroyRef,
    private projectFacade: ProjectsFacade,
    private translateService: TranslateService
  ) {}

  ngOnInit(): void {
    this.projectFacade
      .getProjectById(this.projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(project => {
        if (project) {
          this.project = project;
        }
      });
    this.projectFormlyModel = { title: this.project.title, notes: this.project.notes || '' };
    this.projectForm = new FormGroup({});
    this.projectFormFields = this.fields;
  }

  closeNotesModal(): void {
    this.closeModal.emit();
  }

  updateProject(): void {
    this.projectFacade.updateProject({
      id: this.project.id,
      title: this.projectFormlyModel.title,
      notes: this.projectFormlyModel.notes,
    });

    this.closeNotesModal();
  }

  getTranslation(key: string): string {
    return this.translateService.instant(key);
  }
}
