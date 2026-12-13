import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { ChatEntry } from '../../../../../../../models/chats/chat-entry.model';
import { ChatsListComponent } from './chats-list.component';

describe('ChatsListComponent', () => {
  const createChat = (id: string, content: string, creationDate: Date): ChatEntry => ({
    id,
    content,
    creationDate,
    creator: 'max',
    type: 'CHAT',
    reference: '',
    deep: 0,
  });
  const chats: ChatEntry[] = [
    createChat('chat-1', 'Schönes Rennen!', new Date(2026, 10, 5)),
    createChat('chat-2', 'Wann ist der Start?', new Date(2026, 9, 20)),
    createChat('chat-3', 'Danke an das Orga-Team', new Date(2026, 10, 28)),
  ];

  let fixture: ComponentFixture<ChatsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [ChatsListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatsListComponent);
  });

  function render(entries: ChatEntry[]): void {
    fixture.componentRef.setInput('chats$', of(entries));
    fixture.detectChanges();
  }

  function rows(): string[][] {
    return Array.from<HTMLTableRowElement>(fixture.nativeElement.querySelectorAll('tbody tr')).map(row =>
      Array.from(row.cells).map(cell => cell.textContent?.trim() ?? '')
    );
  }

  function contents(): string[] {
    return rows().map(([content]) => content);
  }

  function header(index: number): HTMLTableCellElement {
    return fixture.nativeElement.querySelectorAll('thead th')[index];
  }

  function sortBy(index: number): void {
    header(index).click();
    fixture.detectChanges();
  }

  function sortIcon(index: number): DOMTokenList | undefined {
    return header(index).querySelector('i')?.classList;
  }

  function search(term: string): void {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#table-filtering-search');
    input.value = term;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  // ngb-pagination emits page changes asynchronously
  async function goToPage(page: string): Promise<void> {
    const links = Array.from<HTMLAnchorElement>(fixture.nativeElement.querySelectorAll('ngb-pagination a.page-link'));
    links.find(link => link.textContent?.trim() === page)?.click();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function selectPageSize(index: number): void {
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select.select-page-size');
    select.selectedIndex = index;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function manyChats(count: number): ChatEntry[] {
    return Array.from({ length: count }, (_, index) =>
      createChat(`chat-${index + 1}`, `Beitrag ${index + 1}`, new Date(2026, 10, index + 1))
    );
  }

  it('should show the content and the german creation date of every chat', () => {
    render(chats);

    expect(rows()).toEqual([
      ['Schönes Rennen!', '5.11.2026'],
      ['Wann ist der Start?', '20.10.2026'],
      ['Danke an das Orga-Team', '28.11.2026'],
    ]);
  });

  it('should show a hint when there are no chats', () => {
    render([]);

    expect(rows()).toEqual([['general.table.elements.not-found']]);
  });

  it('should span the hint across all columns', () => {
    render([]);

    const hint: HTMLTableCellElement = fixture.nativeElement.querySelector('tbody td');
    expect(hint.colSpan).toBe(fixture.nativeElement.querySelectorAll('thead th').length);
  });

  it('should filter the chats case-insensitively by their content and highlight the term', () => {
    render(chats);

    search('START');

    expect(contents()).toEqual(['Wann ist der Start?']);
    expect(fixture.nativeElement.querySelector('tbody .ngb-highlight')?.textContent).toBe('Start');
  });

  it('should show a hint when no chat matches the filter', () => {
    render(chats);

    search('Paddel');

    expect(rows()).toEqual([['general.table.elements.not-found']]);
  });

  it('should sort by creation date ascending, descending and back to the original order', () => {
    render(chats);

    sortBy(1);
    expect(contents()).toEqual(['Wann ist der Start?', 'Schönes Rennen!', 'Danke an das Orga-Team']);
    expect(sortIcon(1)).toContain('bi-arrow-up');

    sortBy(1);
    expect(contents()).toEqual(['Danke an das Orga-Team', 'Schönes Rennen!', 'Wann ist der Start?']);
    expect(sortIcon(1)).toContain('bi-arrow-down');

    sortBy(1);
    expect(contents()).toEqual(['Schönes Rennen!', 'Wann ist der Start?', 'Danke an das Orga-Team']);
    expect(sortIcon(1)).toContain('bi-arrow-down-up');
  });

  it('should restart sorting ascending when switching the column', () => {
    render(chats);
    sortBy(1);
    sortBy(1);

    sortBy(0);

    expect(sortIcon(0)).toContain('bi-arrow-up');
    expect(sortIcon(1)).toContain('bi-arrow-down-up');
  });

  it('should sort case-insensitively by content ascending and descending', () => {
    render([...chats, createChat('chat-4', 'anmeldung offen?', new Date(2026, 10, 1))]);

    sortBy(0);
    expect(sortIcon(0)).toContain('bi-arrow-up');
    expect(contents()).toEqual([
      'anmeldung offen?',
      'Danke an das Orga-Team',
      'Schönes Rennen!',
      'Wann ist der Start?',
    ]);

    sortBy(0);
    expect(sortIcon(0)).toContain('bi-arrow-down');
    expect(contents()).toEqual([
      'Wann ist der Start?',
      'Schönes Rennen!',
      'Danke an das Orga-Team',
      'anmeldung offen?',
    ]);
  });

  it('should label the columns with chat-specific keys', () => {
    render(chats);

    expect(header(0).textContent?.trim()).toBe('chats.general.table.column.content');
    expect(header(1).textContent?.trim()).toBe('chats.general.table.column.creation-date');
  });

  it('should show ten chats per page and switch to the next page', async () => {
    render(manyChats(12));
    expect(contents().length).toBe(10);

    await goToPage('2');

    expect(contents()).toEqual(['Beitrag 11', 'Beitrag 12']);
  });

  it('should show more chats on the first page after changing the page size', async () => {
    render(manyChats(17));
    await goToPage('2');
    expect(contents()[0]).toBe('Beitrag 11');

    selectPageSize(1);

    expect(contents().length).toBe(15);
    expect(contents()[0]).toBe('Beitrag 1');
  });

  it('should return to the first page when filtering', async () => {
    render(manyChats(12));
    await goToPage('2');
    expect(contents()[0]).toBe('Beitrag 11');

    search('Beitrag 1');

    expect(contents()).toEqual(['Beitrag 1', 'Beitrag 10', 'Beitrag 11', 'Beitrag 12']);
  });
});
