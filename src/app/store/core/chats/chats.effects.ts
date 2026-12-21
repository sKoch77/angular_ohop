import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, mergeMap } from 'rxjs/operators';
import { mapErrorToAction } from '../../../utils/operators';
import { successMessage } from '../messages';
import { ChatService } from '../../../services/chats/chats.service';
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

@Injectable()
export class ChatsEffects {
  private actions$ = inject(Actions);
  private chatService = inject(ChatService);

  loadChatList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadChats),
      switchMap(() =>
        this.chatService.loadChatEntitiesList().pipe(
          map(entities => loadChatsSuccessful({ entities })),
          mapErrorToAction(loadChatsFail)
        )
      )
    )
  );

  createChatEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createChatEntry),
      map(data => data.payload),
      switchMap(payload =>
        this.chatService.createChatEntry(payload.entry).pipe(
          mergeMap(entry => [
            createChatEntrySuccessful({ entry }),
            successMessage({ message: 'chats.create.success' }),
          ]),
          mapErrorToAction(createChatEntryFail)
        )
      )
    )
  );

  deleteChatEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteChatEntry),
      map(data => data.payload),
      switchMap(payload =>
        this.chatService.deleteChatEntry(payload.id).pipe(
          mergeMap(() => [
            deleteChatEntrySuccessful({ id: payload.id }),
            successMessage({ message: 'chats.delete.success' }),
          ]),
          mapErrorToAction(deleteChatEntryFail)
        )
      )
    )
  );
}
