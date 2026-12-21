import { inject } from '@angular/core';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { ChatEntry } from '../../chats/chat-entry.model';

export class ChatEntryModel {
  creator!: string;
  type!: 'PADDLE_MARKET_OFFER' | 'PADDLE_MARKET_SEARCH' | 'CHAT';
  content!: string;
  reference!: string;
  deep!: number;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService = inject(TranslateService);

  fullFillModel(
    chatEntry: ChatEntry,
    type: 'PADDLE_MARKET_OFFER' | 'PADDLE_MARKET_SEARCH' | 'CHAT',
    userId?: string
  ): void {
    this.creator = userId ? userId : '';
    this.content = '';
    this.reference = chatEntry?.id ? chatEntry.id : '';
    this.type = type;
    this.deep = chatEntry ? chatEntry.deep + 1 : 0;
  }

  getFormFields() {
    const guestBookFields: FormlyFieldConfig[] = [
      {
        key: 'creator',
        type: 'input',
        props: {
          label: this.getTranslation('chats.general.creator.label'),
          required: true,
          // The author is the logged in user and cannot be changed.
          readonly: true,
        },
      },
      {
        key: 'content',
        type: 'textarea',
        className: 'col-12',
        props: {
          label: this.getTranslation('chats.create.comment.label'),
          placeholder: this.getTranslation('chats.create.comment.placeholder'),
          required: true,
          rows: 5,
          maxLength: 1500,
        },
      },
      {
        type: 'template',
        expressions: {
          template: (field: FormlyFieldConfig) => {
            const contentField = field.parent?.get?.('content');
            const length = contentField?.formControl?.value?.length || 0;
            return `<div class="d-flex flex-column flex-md-row justify-content-end justify-content-md-between align-items-start align-items-md-center formly-textarea-counter"><span class="entry-note order-last order-md-first">${this.getTranslation('chats.general.entry.note.validation')}</span><span class="order-first order-md-last">${length}/1500 ${this.getTranslation('general.symbols')}</span></div>`;
          },
        },
      },
    ];

    const paddleMarketFields: FormlyFieldConfig = {
      fieldGroupClassName: 'row',
      fieldGroup: [
        {
          key: 'creator',
          type: 'input',
          className: 'col-md-6',
          props: {
            label: this.getTranslation('chats.general.creator.label'),
            required: true,
            readonly: true,
          },
        },
        {
          key: 'type',
          type: 'select',
          className: 'col-md-6',
          props: {
            label: this.getTranslation('chats.create.type.label'),
            placeholder: this.getTranslation('chats.create.type.placeholder'),
            options: [
              {
                label: this.getTranslation('chats.entry.type.paddle_market_offer'),
                value: 'PADDLE_MARKET_OFFER',
              },
              {
                label: this.getTranslation('chats.entry.type.paddle_market_search'),
                value: 'PADDLE_MARKET_SEARCH',
              },
            ],
            required: true,
          },
        },
        {
          key: 'content',
          type: 'textarea',
          className: 'col-12',
          props: {
            label: this.getTranslation('chats.create.comment.label'),
            placeholder: this.getTranslation('chats.create.comment.placeholder'),
            required: true,
            rows: 5,
            maxLength: 1500,
          },
        },
        {
          type: 'template',
          expressions: {
            template: (field: FormlyFieldConfig) => {
              const contentField = field.parent?.get?.('content');
              const length = contentField?.formControl?.value?.length || 0;
              return `<div class="d-flex flex-column flex-md-row justify-content-end justify-content-md-between align-items-start align-items-md-center formly-textarea-counter"><span class="entry-note order-last order-md-first">${this.getTranslation('chats.general.entry.note.validation')}</span><span class="order-first order-md-last">${length}/1500 ${this.getTranslation('general.symbols')}</span></div>`;
            },
          },
        },
      ],
    };

    return this.type === 'CHAT' ? guestBookFields : [paddleMarketFields];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toChatEntry(): ChatEntry {
    return {
      creator: this.creator,
      content: this.content,
      type: this.type,
      reference: this.reference,
      id: '',
      deep: this.deep,
      creationDate: new Date(),
    };
  }
}
