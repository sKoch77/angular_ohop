import { ChatEntry, ChatEntryNode, ChatEntryTree } from './chat-entry.model';

export function getTree(list: ChatEntry[]): ChatEntryTree {
  // Finde Root-Knoten (ohne Referenz oder deep === 0)
  const roots = list.filter(entry => !entry.reference || entry.reference === '');

  // Sortiere Roots nach Erstellungsdatum
  const sortedRoots = roots.sort((a, b) => new Date(a.creationDate).getTime() - new Date(b.creationDate).getTime());

  // Baue den Baum rekursiv auf
  const rootNodes: ChatEntryNode[] = sortedRoots.map(root => buildNode(root, null, list));

  return {
    roots: rootNodes,
  };
}

function buildNode(entry: ChatEntry, parent: ChatEntry | null, list: ChatEntry[]): ChatEntryNode {
  // Finde direkte Kinder dieses Knotens
  const directChildren = list.filter(e => e.reference === entry.id);

  // Sortiere Kinder nach Erstellungsdatum
  const sortedChildren = directChildren.sort(
    (a, b) => new Date(a.creationDate).getTime() - new Date(b.creationDate).getTime()
  );

  // Baue Kinder-Knoten rekursiv auf
  const childNodes: ChatEntryNode[] = sortedChildren.map(child => buildNode(child, entry, list));

  // Zähle alle Kind-Einträge rekursiv (direkte + deren Kinder)
  const totalChildEntries = childNodes.reduce((sum, child) => sum + 1 + (child.totalChildEntries ?? 0), 0);

  return {
    parentNode: parent as ChatEntry,
    currentNode: entry,
    totalChildEntries,
    children: childNodes,
  };
}
