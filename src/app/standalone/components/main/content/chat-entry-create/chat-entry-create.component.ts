import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ChangeDetectionStrategy, output, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormOptions, FormlyModule } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { ChatEntryModel } from '../../../../../models/formly/chat-entry/chat-entry-formly.model';
import { User } from '../../../../../models/users/users.model';
@Component({
  selector: 'app-chat-entry-create',
  templateUrl: './chat-entry-create.component.html',
  styleUrls: ['./chat-entry-create.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule, TranslatePipe],
})
export class ChatEntryCreateComponent implements OnInit {
  readonly canBeCancelled = input<boolean>(false);
  readonly parent = input<ChatEntry>();
  readonly currentUser = input<User>();
  readonly type = input<'PADDLE_MARKET_OFFER' | 'PADDLE_MARKET_SEARCH' | 'CHAT'>();
  readonly terminated = output<boolean>();
  options: FormlyFormOptions = {};
  createEntryForm = new FormGroup({});
  createEntryModel: ChatEntryModel;
  createEntryFields!: Array<FormlyFieldConfig>;

  constructor(private chatsFacade: ChatsFacade) {
    this.createEntryModel = new ChatEntryModel(inject(TranslateService));
  }

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.createEntryModel.fullFillModel(this.parent()!, this.type()!, this.initialCreator());
    this.createEntryFields = this.createEntryModel.getFormFields();
  }

  private initialCreator(): string | undefined {
    const currentUser = this.currentUser();
    return currentUser ? currentUser.username : 'anonym';
  }

  private resetForm(): void {
    this.createEntryForm.reset({ creator: this.initialCreator(), type: this.type() });
  }

  submit() {
    if (this.createEntryForm.valid) {
      this.chatsFacade.createChatEntry(this.createEntryModel.toChatEntry());
      this.terminated.emit(true);
      this.resetForm();
    }
  }

  close() {
    this.terminated.emit(true);
    this.resetForm();
  }
}
