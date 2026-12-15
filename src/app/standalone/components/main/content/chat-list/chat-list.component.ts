import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, input } from '@angular/core';
import { map, Observable } from 'rxjs';
import { getTree } from '../../../../../models/chats/chat-entry-sorting';
import { ChatEntry, ChatEntryTree } from '../../../../../models/chats/chat-entry.model';
import { ChatItemComponent } from '../chat-item/chat-item.component';

@Component({
  selector: 'app-chat-list',
  templateUrl: './chat-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, NgTemplateOutlet, ChatItemComponent],
})
export class ChatListComponent implements OnInit {
  readonly chats$ = input.required<Observable<ChatEntry[]>>();

  entryTree$?: Observable<ChatEntryTree>;

  ngOnInit(): void {
    this.entryTree$ = this.chats$().pipe(map(entities => getTree(entities)));
  }
}
