import { chatsAdapter, ChatState } from './chats.reducer';
import { createSelector } from '@ngrx/store';

const getChatState = (state: { chats: ChatState }) => {
  return state.chats;
};

const { selectAll } = chatsAdapter.getSelectors(getChatState);

export const getPaddleMarketOfferChats = createSelector(selectAll, allChats =>
  allChats.filter(chat => chat.type === 'PADDLE_MARKET_OFFER')
);

export const getPaddleMarketSearchChats = createSelector(selectAll, allChats =>
  allChats.filter(chat => chat.type === 'PADDLE_MARKET_SEARCH')
);

export const getChatChats = createSelector(selectAll, allChats => allChats.filter(chat => chat.type === 'CHAT'));

export const getAllChats = createSelector(selectAll, allChats => allChats);

export const getChatEntry = (entryID: string) =>
  createSelector(selectAll, entities => entities?.find(r => r.id === entryID));
