import { ChatEntry } from './chat-entry.model';

export function sort(list: ChatEntry[]): ChatEntry[] {
  const deepSortedList = list.sort((a, b) => (a.deep ?? 0) - (b.deep ?? 0));

  const sortedList: ChatEntry[] = [];
  let currentDeep = 0;

  for (const entry of deepSortedList) {
    if (entry.deep === currentDeep && sortedList.find(e => e.id === entry.id) === undefined) {
      sortedList.push(entry);
      getChildren(entry.id, deepSortedList).forEach(child => sortedList.push(child));
    }

    if ((entry.deep ?? 0) > currentDeep) {
      currentDeep++;
    }
  }
  return sortedList;
}

function getChildren(id: string, list: ChatEntry[]): ChatEntry[] {
  return list.filter(entry => entry.reference === id).flatMap(child => [child, ...getChildren(child.id, list)]);
}
