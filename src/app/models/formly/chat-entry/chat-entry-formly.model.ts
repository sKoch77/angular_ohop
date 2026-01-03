import { FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { ChatEntry } from '../../chats/chat-entry.model';

export class ChatEntryModel {
  creator!: string;
  type!: 'PADDLE_MARKET_OFFER' | 'PADDLE_MARKET_SEARCH' | 'CHAT';
  content!: string;
  reference!: string;
  deep!: number;

  constructor(private translateService: TranslateService) {}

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
    const contentField: FormlyFieldConfig = {
      key: 'content',
      type: 'textarea',
      className: 'col-12',
      props: {
        label: this.getTranslation('chats.create.comment.label'),
        placeholder: this.getTranslation('chats.create.comment.placeholder'),
        required: true,
        rows: 5,
      },
    };
    const typeField: FormlyFieldConfig = {
      key: 'type',
      type: 'select',
      className: 'col-6',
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
    };

    return this.type === 'CHAT' ? [contentField] : [contentField, typeField];
  }

  getTranslation(key: string): string {
    return this.translateService.instant(key);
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
