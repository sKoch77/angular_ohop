import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { ChatEntry } from '../../models/chats/chat-entry.model';
import { map, Observable } from 'rxjs';
import { ChatEntryData, ChatEntryListData } from '../../models/chats/chat-entry.interface';
import { ApiService } from '../api.service';

/**
 * @class ChatService
 * @description Service for managing chat-related operations, including retrieving, creating, and deleting chat entries.
 * Provides methods to interact with a RESTful API for chat entities.
 *
 * @property {string} baseURL - The base URL for the REST client, sourced from the environment configuration.
 *
 * @method loadChatEntitiesList
 * @description Fetches a list of chat entries filtered by type.
 * @param {string} type - The type of chat entries to retrieve.
 * @returns {Observable<ChatEntry[]>} An observable containing an array of chat entries.
 *
 * @method getChatEntry
 * @description Retrieves a specific chat entry by its ID.
 * @param {string} id - The unique identifier of the chat entry.
 * @returns {Observable<ChatEntry>} An observable containing the requested chat entry.
 *
 * @method createChatEntry
 * @description Creates a new chat entry.
 * @param {ChatEntry} entry - The chat entry object to be created.
 * @returns {Observable<ChatEntry>} An observable containing the created chat entry.
 *
 * @method deleteChatEntry
 * @description Deletes a chat entry by its ID.
 * @param {string} id - The unique identifier of the chat entry to delete.
 * @returns {Observable<string>} An observable containing a confirmation message or status.
 */
@Injectable({ providedIn: 'root' })
export class ChatService {
  private apiService = inject(ApiService);

  loadChatEntitiesList(type?: string): Observable<ChatEntry[]> {
    return this.apiService
      .get<ChatEntryListData>(
        '/chats',
        type
          ? {
              params: new HttpParams().set('type', type),
            }
          : {}
      )
      .pipe(
        map(result =>
          result.data.sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime())
        )
      );
  }

  getChatEntry(id: string): Observable<ChatEntry> {
    return this.apiService.get<ChatEntry>(`/chats/${id}`);
  }

  createChatEntry(entry: ChatEntry): Observable<ChatEntry> {
    return this.apiService.post<ChatEntryData>('/chats', entry).pipe(map(result => result.data));
  }

  deleteChatEntry(id: string): Observable<string> {
    return this.apiService.delete<string>(`/chats/${id}`);
  }
}
