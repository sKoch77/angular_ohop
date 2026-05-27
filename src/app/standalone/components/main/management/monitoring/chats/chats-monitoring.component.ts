import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { filter, map, Observable } from 'rxjs';
import { ChatEntry } from '../../../../../../models/chats/chat-entry.model';
import { PageSectionComponent } from '../../../../general/page-section/page-section.component';
import { ChatsListComponent } from './chats-list/chats-list.component';

@Component({
  selector: 'app-chats-monitoring',
  standalone: true,
  templateUrl: './chats-monitoring.component.html',
  imports: [CommonModule, TranslateModule, ChatsListComponent, PageSectionComponent],
})
export class ChatsMonitoringComponent implements OnInit {
  @Input() paddleMarketChats$!: Observable<ChatEntry[]>;
  @Input() guestBookChats$!: Observable<ChatEntry[]>;

  ngOnInit(): void {
    // Filter guest book, not older than 3 months
    this.guestBookChats$ = this.guestBookChats$.pipe(
      filter(chats => !!chats),
      map(chats => {
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

        return chats!.filter(chat => {
          const chatDate = new Date(chat.creationDate);
          return chatDate >= threeMonthsAgo;
        });
      })
    );

    // Filter paddle market, not older than 3 months
    this.paddleMarketChats$ = this.paddleMarketChats$.pipe(
      filter(chats => !!chats),
      map(chats => {
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

        return chats!.filter(chat => {
          const chatDate = new Date(chat.creationDate);
          return chatDate >= threeMonthsAgo;
        });
      })
    );
  }
}
