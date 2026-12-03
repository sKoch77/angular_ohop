import { HttpParams } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { ChatEntry } from '../../models/chats/chat-entry.model';
import { ApiService } from '../api.service';
import { ChatService } from './chats.service';

describe('ChatService', () => {
  function chatEntry(id: string, creationDate: string): ChatEntry {
    return {
      id,
      creator: 'Max',
      type: 'CHAT',
      content: `Entry ${id}`,
      creationDate: new Date(creationDate),
      reference: '',
      deep: 0,
    };
  }

  let service: ChatService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    apiService = jasmine.createSpyObj<ApiService>('ApiService', ['get', 'post', 'delete']);

    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: apiService }],
    });

    service = TestBed.inject(ChatService);
  });

  describe('loadChatEntitiesList', () => {
    it('should load the chat entries sorted by creation date, newest first', async () => {
      const oldest = chatEntry('1', '2025-01-10T10:00:00Z');
      const newest = chatEntry('2', '2026-11-30T08:00:00Z');
      const middle = chatEntry('3', '2026-03-15T12:00:00Z');
      apiService.get.and.returnValue(of({ data: [oldest, newest, middle] }));

      const entries = await firstValueFrom(service.loadChatEntitiesList());

      expect(entries.map(e => e.id)).toEqual(['2', '3', '1']);
    });

    it('should request all chat entries without type filter when no type is given', async () => {
      apiService.get.and.returnValue(of({ data: [] }));

      await firstValueFrom(service.loadChatEntitiesList());

      expect(apiService.get).toHaveBeenCalledOnceWith('/chats', {});
    });

    it('should filter the chat entries by the given type', async () => {
      apiService.get.and.returnValue(of({ data: [] }));

      await firstValueFrom(service.loadChatEntitiesList('PADDLE_MARKET_OFFER'));

      const [path, options] = apiService.get.calls.mostRecent().args;
      expect(path).toBe('/chats');
      expect(options?.params).toEqual(jasmine.any(HttpParams));
      expect(options?.params?.get('type')).toBe('PADDLE_MARKET_OFFER');
    });
  });

  it('should load a single chat entry by id', async () => {
    const entry = chatEntry('1', '2026-01-01T00:00:00Z');
    apiService.get.and.returnValue(of(entry));

    expect(await firstValueFrom(service.getChatEntry('1'))).toEqual(entry);
    expect(apiService.get).toHaveBeenCalledOnceWith('/chats/1');
  });

  it('should create a chat entry and return the created entry', async () => {
    const entry = chatEntry('1', '2026-01-01T00:00:00Z');
    apiService.post.and.returnValue(of({ data: entry }));

    expect(await firstValueFrom(service.createChatEntry(entry))).toEqual(entry);
    expect(apiService.post).toHaveBeenCalledOnceWith('/chats', entry);
  });

  it('should delete a chat entry by id', async () => {
    apiService.delete.and.returnValue(of('1'));

    expect(await firstValueFrom(service.deleteChatEntry('1'))).toBe('1');
    expect(apiService.delete).toHaveBeenCalledOnceWith('/chats/1');
  });
});
