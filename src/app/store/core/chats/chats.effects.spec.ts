import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take, throwError, toArray } from 'rxjs';
import { ChatEntry } from '../../../models/chats/chat-entry.model';
import { ChatService } from '../../../services/chats/chats.service';
import { successMessage } from '../messages';
import {
  createChatEntry,
  createChatEntrySuccessful,
  loadChats,
  loadChatsFail,
  loadChatsSuccessful,
} from './chats.actions';
import { ChatsEffects } from './chats.effects';

describe('ChatsEffects', () => {
  const entry: ChatEntry = {
    id: '1',
    type: 'CHAT',
    creator: '',
    content: '',
    creationDate: new Date(),
    reference: '',
    deep: 0,
  };
  let actions$: ReplaySubject<Action>;
  let service: jasmine.SpyObj<ChatService>;
  let effects: ChatsEffects;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    service = jasmine.createSpyObj<ChatService>('ChatService', [
      'loadChatEntitiesList',
      'createChatEntry',
      'deleteChatEntry',
    ]);
    TestBed.configureTestingModule({
      providers: [ChatsEffects, provideMockActions(() => actions$), { provide: ChatService, useValue: service }],
    });
    effects = TestBed.inject(ChatsEffects);
  });

  it('should emit the created entry and the success notification', done => {
    service.createChatEntry.and.returnValue(of(entry));
    effects.createChatEntry$.pipe(take(2), toArray()).subscribe(actions => {
      expect(service.createChatEntry).toHaveBeenCalledOnceWith(entry);
      expect(actions).toEqual([
        createChatEntrySuccessful({ entry }),
        successMessage({ message: 'chats.create.success' }),
      ]);
      done();
    });
    actions$.next(createChatEntry({ entry }));
  });

  it('should map a load failure and continue processing later loads', done => {
    const error = new HttpErrorResponse({ status: 500 });
    service.loadChatEntitiesList.and.returnValues(
      throwError(() => error),
      of([entry])
    );
    effects.loadChatList$.pipe(take(2), toArray()).subscribe(actions => {
      expect(actions).toEqual([loadChatsFail({ error }), loadChatsSuccessful({ entities: [entry] })]);
      done();
    });
    actions$.next(loadChats());
    actions$.next(loadChats());
  });
});
