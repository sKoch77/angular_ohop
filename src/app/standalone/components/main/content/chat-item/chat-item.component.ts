import { AsyncPipe, NgClass } from '@angular/common';
import { Component, computed, input, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { User } from '../../../../../models/users/users.model';
import { ChatEntryCreateComponent } from '../chat-entry-create/chat-entry-create.component';

@Component({
  selector: 'app-chat-item',
  templateUrl: './chat-item.component.html',
  styleUrls: ['./chat-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [AsyncPipe, NgClass, TranslatePipe, ChatEntryCreateComponent],
})
export class ChatItemComponent implements OnInit {
  private chatFacade = inject(ChatsFacade);
  private authFacade = inject(AuthFacade);

  item = input.required<ChatEntry>();
  answerCount = input<number>();
  user$!: Observable<User | undefined>;
  showCreateEntrySlot = false;
  showAnswers = true;

  // the lightness of a reply starts at the theme's base and changes by the theme's step per level (OQ-015)
  backgroundColor = computed(() => {
    const deep = this.item().deep || 0;
    if (deep === 0) {
      return null;
    }
    const lightness = `calc(var(--ohop-reply-lightness-base) + ${deep} * var(--ohop-reply-lightness-step))`;
    return `hsl(216, 60%, clamp(0%, ${lightness}, 100%))`;
  });

  ngOnInit(): void {
    this.user$ = this.authFacade.user$;
  }

  transformDate(date: Date): string {
    return new Date(date).toLocaleDateString('de-DE');
  }

  deleteChatEntry() {
    this.chatFacade.deleteChatEntry(this.item().id);
  }

  toggleCreationSlot() {
    this.showCreateEntrySlot = !this.showCreateEntrySlot;
  }

  toggleShowAnswers() {
    this.showAnswers = !this.showAnswers;
  }
}
