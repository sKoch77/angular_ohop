import { Component, ChangeDetectionStrategy, computed, input } from '@angular/core';
import { filter, map, Observable } from 'rxjs';
import { ChatEntry } from '../../../../../../models/chats/chat-entry.model';
import { PageSectionComponent } from '../../../../general/page-section/page-section.component';
import { ChatsListComponent } from './chats-list/chats-list.component';

@Component({
  selector: 'app-chats-monitoring',
  templateUrl: './chats-monitoring.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ChatsListComponent, PageSectionComponent],
})
export class ChatsMonitoringComponent {
  readonly paddleMarketChats$ = input.required<Observable<ChatEntry[]>>();
  readonly guestBookChats$ = input.required<Observable<ChatEntry[]>>();

  // UC-004 BR-004: The filtered chats are derived; the received inputs stay unchanged.
  // Filter guest book, not older than 3 months
  readonly recentGuestBookChats$ = computed(() =>
    this.guestBookChats$().pipe(
      filter(chats => !!chats),
      map(chats => {
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

        return chats!.filter(chat => {
          const chatDate = new Date(chat.creationDate);
          return chatDate >= threeMonthsAgo;
        });
      })
    )
  );

  // Filter paddle market, not older than 3 months
  readonly recentPaddleMarketChats$ = computed(() =>
    this.paddleMarketChats$().pipe(
      filter(chats => !!chats),
      map(chats => {
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

        return chats!.filter(chat => {
          const chatDate = new Date(chat.creationDate);
          return chatDate >= threeMonthsAgo;
        });
      })
    )
  );
}
