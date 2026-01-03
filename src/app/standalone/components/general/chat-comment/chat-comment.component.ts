import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ChatEntry } from '../../../../models/chats/chat-entry.model';

@Component({
  selector: 'app-chat-comment',
  standalone: true,
  templateUrl: './chat-comment.component.html',
  imports: [CommonModule, TranslateModule],
})
export class ChatCommentComponent {
  @Input() content!: ChatEntry;
  @Input() cutOff!: number;
  @Input() title!: string;

  transformDate(date: Date): string {
    return new Date(date).toLocaleDateString('de-DE');
  }

  cutOffText(text: string): string {
    return this.cutOff ? (text.length > this.cutOff ? text.slice(0, this.cutOff).concat('...') : text) : text;
  }
}
