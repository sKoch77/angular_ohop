import { TranslateService } from '@ngx-translate/core';
import { Task } from '../../tasks/tasks.model';

export class TasksModel {
  id!: string;
  status!: string;
  title!: string;
  content!: string;
  members?: string;
  projectId?: string;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
  }

  fullFillModel(task?: Task): void {
    this.id = task?.id ? task.id : '';
    this.status = task?.status ? task.status : '';
    this.title = task?.title ? task.title : '';
    this.content = task?.content ? task.content : '';
    this.members = task?.members ? task.members.join(', ') : '';
    this.projectId = task?.projectId ? task.projectId : '';
  }

  getFormFields() {
    return [
      {
        key: 'title',
        type: 'input',
        props: {
          placeholder: this.getTranslation('tasks.form.title.placeholder'),
          required: true,
          type: 'text',
          label: this.getTranslation('tasks.form.title.label'),
        },
        validation: {
          messages: {
            pattern: this.getTranslation('tasks.form.title.validation-message'),
          },
        },
      },
      {
        key: 'content',
        type: 'textarea',
        props: {
          label: this.getTranslation('tasks.form.content.label'),
          placeholder: this.getTranslation('tasks.form.content.placeholder'),
          required: true,
          rows: 5,
        },
        validation: {
          messages: {
            pattern: this.getTranslation('tasks.form.content.validation-message'),
          },
        },
      },
      {
        key: 'members',
        type: 'input',
        props: {
          placeholder: this.getTranslation('tasks.form.members.placeholder'),
          required: true,
          type: 'text',
          label: this.getTranslation('tasks.form.members.label'),
        },
        validation: {
          messages: {
            pattern: this.getTranslation('tasks.form.members.validation-message'),
          },
        },
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toTask(): Task {
    return {
      id: this.id ? this.id : '',
      status: (this.status ? this.status : 'New') as 'New' | 'InProgress' | 'Resolved',
      title: this.title,
      content: this.content,
      members: this.members ? this.members.split(', ') : [],
      projectId: this.projectId ? this.projectId : '',
    };
  }
}
