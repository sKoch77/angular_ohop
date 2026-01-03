import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { ChatEntry } from '../../../models/chats/chat-entry.model';
import { HttpError } from '../../../models/http-error/http-error.model';

export const loadChats = createAction('[DB Event Action] Get all chat entities');

export const loadPaddleMarketOfferChats = createAction(
  '[DB Event Action] Get chat entities list of Paddle Market Offer Type',
  payload<{ last: boolean }>()
);
export const loadPaddleMarketSearchChats = createAction(
  '[DB Event Action] Get chat entities list of Paddle Market Search Type',
  payload<{ last: boolean }>()
);
export const loadChatChats = createAction(
  '[DB Event Action] Get chat entities list of Chat Type',
  payload<{ last: boolean }>()
);

export const loadChatsSuccessful = createAction(
  '[DB Event Action] Get chat entities list Successful',
  payload<{ entities: ChatEntry[] }>()
);

export const loadChatsFail = createAction(
  '[DB Event Action] Get chat entities list Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const createChatEntry = createAction('[DB Event Action] Create chat entry', payload<{ entry: ChatEntry }>());

export const createChatEntrySuccessful = createAction(
  '[DB Event Action] Create chat entry Successful',
  payload<{ entry: ChatEntry }>()
);

export const createChatEntryFail = createAction(
  '[DB Event Action] Create chat entry Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const deleteChatEntry = createAction('[DB Event Action] Delete chat entry', payload<{ id: string }>());

export const deleteChatEntrySuccessful = createAction(
  '[DB Event Action] Delete chat entry Successful',
  payload<{ id: string }>()
);

export const deleteChatEntryFail = createAction(
  '[DB Event Action] Delete chat entry Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);
