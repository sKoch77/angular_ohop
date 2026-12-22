import { Component, TemplateRef, ChangeDetectionStrategy, output, inject } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ProjectsFacade } from '../../../../../../../core/facades/projects.facade';
import { ProjectsModel } from '../../../../../../../models/formly/projects/projects-formly.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-project-create',
  templateUrl: './project-create.component.html',
  styleUrls: ['./project-create.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ConfirmDialogComponent,
    ReactiveFormsModule,
    FormlyModule,
    TranslatePipe,
    TranslateHtmlPipe,
    PageSectionTitleComponent,
  ],
})
export class ProjectCreateComponent {
  private modalService = inject(NgbModal);
  private projectFacade = inject(ProjectsFacade);

  readonly terminated = output<void>();
  projectForm: FormGroup;
  projectModel: ProjectsModel;
  projectFields!: Array<FormlyFieldConfig>;

  constructor() {
    this.projectModel = new ProjectsModel();
    this.projectForm = new FormGroup({});
    this.projectFields = this.projectModel.getFormFields();
  }

  open(content: TemplateRef<unknown>): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
    }
    this.modalService.open(content, { centered: true });
  }

  submit(confirmed: boolean) {
    if (confirmed && this.projectForm.valid) {
      this.projectFacade.createProject(this.projectModel.toProject());
      this.projectForm.reset();
      this.modalService.dismissAll();
      // TODO: The 'emit' function requires a mandatory boolean argument
      this.terminated.emit();
    }
    this.modalService.dismissAll();
  }

  close(): void {
    // TODO: The 'emit' function requires a mandatory boolean argument
    this.terminated.emit();
  }
}
