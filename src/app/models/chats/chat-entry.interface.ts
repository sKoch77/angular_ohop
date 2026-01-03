import { ChatEntry } from './chat-entry.model';

export interface ChatEntryListData {
  data: ChatEntry[];
  error?: string;
}

export interface ChatEntryData {
  data: ChatEntry;
  error?: string;
}
