import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import {
  getAllChats,
  getChatChats,
  getPaddleMarketOfferChats,
  getPaddleMarketSearchChats,
} from '../../store/core/chats/chats.selectors';
import { ChatEntry } from '../../models/chats/chat-entry.model';
import { createChatEntry, deleteChatEntry, loadChats } from '../../store/core/chats';
import { ChatState } from '../../store/core/chats/chats.reducer';
import { map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatsFacade {
  private store = inject<Store<{ chats: ChatState }>>(Store);

  paddleMarketOfferChats$ = this.store.pipe(select(getPaddleMarketOfferChats));
  paddleMarketSearchChats$ = this.store.pipe(select(getPaddleMarketSearchChats));
  paddleMarketChats$ = this.store.pipe(
    select(getAllChats),
    map(chats => chats.filter(chat => chat.type !== 'CHAT'))
  );

  chatChats$ = this.store.pipe(select(getChatChats));

  loadChats() {
    this.store.dispatch(loadChats());
  }

  createChatEntry(entry: ChatEntry) {
    this.store.dispatch(createChatEntry({ entry }));
  }

  deleteChatEntry(id: string) {
    this.store.dispatch(deleteChatEntry({ id }));
  }
}
