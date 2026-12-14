import { TranslateService } from '@ngx-translate/core';
import { Project } from '../../projects/projects.model';

export class ProjectsModel {
  id!: string;
  title!: string;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
  }

  fullFillModel(project?: Project): void {
    this.id = project?.id ? project.id : '';
    this.title = project?.title ? project.title : '';
  }

  getFormFields() {
    return [
      {
        key: 'title',
        type: 'input',
        props: {
          placeholder: this.getTranslation('projects.form.title.placeholder'),
          required: true,
          type: 'text',
          label: this.getTranslation('projects.form.title.label'),
        },
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toProject(): Project {
    return {
      id: this.id ? this.id : '',
      title: this.title,
    };
  }
}
