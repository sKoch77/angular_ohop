import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { getTree } from '../../../../../models/chats/chat-entry-sorting';
import { ChatEntry, ChatEntryTree } from '../../../../../models/chats/chat-entry.model';
import { ChatItemComponent } from '../chat-item/chat-item.component';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  templateUrl: './chat-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslateModule, ChatItemComponent],
})
export class ChatListComponent implements OnInit {
  @Input() chats$!: Observable<ChatEntry[]>;
  @Input() isPaddleMarket = true;

  entryTree$?: Observable<ChatEntryTree>;

  ngOnInit(): void {
    this.entryTree$ = this.chats$.pipe(map(entities => getTree(entities)));
  }

  transformDate(date: Date): string {
    return new Date(date).toLocaleDateString('de-DE');
  }
}
