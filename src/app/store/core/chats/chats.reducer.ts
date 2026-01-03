import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { ChatEntry } from '../../../models/chats/chat-entry.model';
import {
  createChatEntry,
  createChatEntryFail,
  createChatEntrySuccessful,
  deleteChatEntry,
  deleteChatEntryFail,
  deleteChatEntrySuccessful,
  loadChats,
  loadChatsFail,
  loadChatsSuccessful,
} from './chats.actions';
import { HttpError } from '../../../models/http-error/http-error.model';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';

export const chatsAdapter = createEntityAdapter<ChatEntry>({
  selectId: chatEntry => chatEntry.id,
});

export interface ChatState extends EntityState<ChatEntry> {
  loading: boolean;
  error: HttpError | undefined;
}

export const initialState: ChatState = chatsAdapter.getInitialState({ loading: false, error: undefined });

export const chatReducer = createReducer(
  initialState,
  on(
    loadChatsFail,
    (state): ChatState => ({
      ...state,
    })
  ),
  setLoadingOn(loadChats, createChatEntry, deleteChatEntry),
  unsetLoadingAndErrorOn(loadChatsSuccessful, createChatEntrySuccessful, deleteChatEntrySuccessful),
  setErrorOn(loadChatsFail, createChatEntryFail, deleteChatEntryFail),
  on(loadChatsSuccessful, (state, action): ChatState => {
    const data = action.payload.entities as ChatEntry[];
    return chatsAdapter.addMany(data, state);
  }),
  on(createChatEntrySuccessful, (state, action): ChatState => {
    const existingEntries = Object.values(state.entities) as ChatEntry[];
    return chatsAdapter.setAll([action.payload.entry, ...existingEntries], state);
  }),
  on(deleteChatEntrySuccessful, (state, action): ChatState => {
    const id = action.payload.id;
    return chatsAdapter.removeOne(id, state);
  })
);
