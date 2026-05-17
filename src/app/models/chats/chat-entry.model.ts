export interface ChatEntry {
  // user how created the article
  creator: string;
  // type
  type: 'PADDLE_MARKET_OFFER' | 'PADDLE_MARKET_SEARCH' | 'CHAT';
  // content of the article
  content: string;
  // date of creation
  creationDate: Date;
  // reference to parent article
  reference: string;
  // id of article
  id: string;
  // deep of the entry
  deep: number;
}

export interface ChatEntryNode {
  parentNode: ChatEntry;
  currentNode: ChatEntry;
  totalChildEntries?: number;
  children: ChatEntryNode[];
}

export interface ChatEntryTree {
  roots: ChatEntryNode[];
}
