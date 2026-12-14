import { TranslateService } from '@ngx-translate/core';
import { Email } from '../../emails/emails.model';

export class EmailsModel {
  subject!: string;
  recipients!: string[];
  sender!: string;
  content!: string;
  attachment!: string[];

  toOptions: { label: string; value: string }[] = [];
  fromOptions: { label: string; value: string }[] = [];
  attachmentsOptions: { label: string; value: string }[] = [];

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
  }

  fullFillModel(
    recipientEmailList: string[],
    senderEmailList: string[],
    email?: Email,
    attachmentNameList?: string[]
  ): void {
    this.subject = email?.subject ? email.subject : '';
    this.recipients = email?.recipients ? email.recipients : [];
    this.sender = email?.sender ? email.sender : '';
    this.content = email?.content ? email.content : '';
    this.attachment = email?.attachment ? email.attachment : [];

    this.toOptions = recipientEmailList.map(email => ({ label: email, value: email }));
    this.fromOptions = senderEmailList.map(email => ({ label: email, value: email }));
    this.attachmentsOptions = attachmentNameList?.map(name => ({ label: name, value: name }))
      ? attachmentNameList?.map(name => ({ label: name, value: name }))
      : [];
  }

  getFormFields() {
    return [
      {
        key: 'subject',
        type: 'input',
        className: 'col-12',
        props: {
          label: this.getTranslation('email.create.subject.label'),
          placeholder: this.getTranslation('email.create.subject.placeholder'),
          required: true,
        },
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'recipients',
            type: 'select',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('email.to.placeholder'),
              label: this.getTranslation('email.to.label'),
              required: true,
              multiple: true,
              options: this.toOptions,
            },
          },
          {
            key: 'sender',
            type: 'select',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('email.from.placeholder'),
              label: this.getTranslation('email.from.label'),
              required: true,
              options: this.fromOptions,
            },
          },
        ],
      },
      {
        key: 'content',
        type: 'textarea',
        className: 'col-12',
        props: {
          label: this.getTranslation('email.create.content.label'),
          placeholder: this.getTranslation('email.create.content.placeholder'),
          rows: 5,
          required: true,
        },
      },
      {
        key: 'attachment',
        type: 'select',
        className: 'col-md-6',
        props: {
          placeholder: this.getTranslation('email.attachments.placeholder'),
          label: this.getTranslation('email.attachments.label'),
          multiple: true,
          options: this.attachmentsOptions,
        },
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toEmail(): Email {
    return {
      content: this.content,
      recipients: this.recipients,
      sender: this.sender,
      subject: this.subject,
      attachment: this.attachment,
    };
  }
}
