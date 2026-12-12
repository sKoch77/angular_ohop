import { ChatEntry } from '../../../models/chats/chat-entry.model';
import { createChatEntrySuccessful, deleteChatEntrySuccessful, loadChatsSuccessful } from './chats.actions';
import { chatReducer, initialState } from './chats.reducer';
import {
  getAllChats,
  getChatChats,
  getChatEntry,
  getPaddleMarketOfferChats,
  getPaddleMarketSearchChats,
} from './chats.selectors';

describe('chatReducer and selectors', () => {
  const chat: ChatEntry = {
    id: '1',
    type: 'CHAT',
    creator: '',
    content: '',
    creationDate: new Date(),
    reference: '',
    deep: 0,
  };
  const offer: ChatEntry = { ...chat, id: '2', type: 'PADDLE_MARKET_OFFER' };
  const search: ChatEntry = { ...chat, id: '3', type: 'PADDLE_MARKET_SEARCH' };

  it('should accumulate entries, prepend new entries and filter by type', () => {
    let state = chatReducer(initialState, loadChatsSuccessful({ entities: [chat, offer] }));
    state = chatReducer(state, createChatEntrySuccessful({ entry: search }));
    const root = { chats: state };

    expect(getAllChats(root).map(entry => entry.id)).toEqual(['3', '1', '2']);
    expect(getChatChats(root)).toEqual([chat]);
    expect(getPaddleMarketOfferChats(root)).toEqual([offer]);
    expect(getPaddleMarketSearchChats(root)).toEqual([search]);
    expect(getChatEntry('2')(root)).toEqual(offer);

    state = chatReducer(state, deleteChatEntrySuccessful({ id: '2' }));
    expect(getChatEntry('2')({ chats: state })).toBeUndefined();
  });
});
