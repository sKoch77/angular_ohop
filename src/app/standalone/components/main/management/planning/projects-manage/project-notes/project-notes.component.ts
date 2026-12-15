import { Component, DestroyRef, OnInit, ChangeDetectionStrategy, output, input, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { Project } from '../../../../../../../models/projects/projects.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';

@Component({
  selector: 'app-project-notes',
  templateUrl: './project-notes.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe, ReactiveFormsModule, FormlyModule],
})
export class ProjectNotesComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private projectFacade = inject(ProjectsFacade);
  private translateService = inject(TranslateService);

  readonly projectId = input.required<string>();
  readonly closeModal = output<void>();
  project?: Project;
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

  ngOnInit(): void {
    this.projectFormlyModel = { title: '', notes: '' };
    this.projectForm = new FormGroup({});
    this.projectFormFields = this.fields;
    this.projectFacade
      .getProjectById(this.projectId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(project => {
        if (project) {
          this.project = project;
          this.projectFormlyModel = { title: project.title, notes: project.notes || '' };
        }
      });
  }

  closeNotesModal(): void {
    this.closeModal.emit();
  }

  updateProject(): void {
    if (!this.project || this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }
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
