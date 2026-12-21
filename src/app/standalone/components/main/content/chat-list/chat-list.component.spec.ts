import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { User } from '../../../../../models/users/users.model';
import { ChatListComponent } from './chat-list.component';

describe('ChatListComponent', () => {
  function chatEntry(id: string, creationDate: Date, reference = '', deep = 0): ChatEntry {
    return { id, creator: `creator-${id}`, type: 'CHAT', content: `content ${id}`, creationDate, reference, deep };
  }

  const member: User = { username: 'max', isAdmin: false, isMember: true };
  const olderRoot = chatEntry('older-root', new Date(2026, 5, 5));
  const newerRoot = chatEntry('newer-root', new Date(2026, 5, 6));
  const laterAnswer = chatEntry('later-answer', new Date(2026, 5, 8), 'newer-root', 1);
  const earlierAnswer = chatEntry('earlier-answer', new Date(2026, 5, 7), 'newer-root', 1);
  const nestedAnswer = chatEntry('nested-answer', new Date(2026, 5, 9), 'later-answer', 2);

  let fixture: ComponentFixture<ChatListComponent>;
  let chats$: BehaviorSubject<ChatEntry[]>;

  beforeEach(async () => {
    chats$ = new BehaviorSubject<ChatEntry[]>([]);

    await TestBed.configureTestingModule({
      imports: [ChatListComponent],
      providers: [
        provideTranslateService(),
        { provide: AuthFacade, useValue: { user$: of(member) } },
        { provide: ChatsFacade, useValue: jasmine.createSpyObj<ChatsFacade>('ChatsFacade', ['deleteChatEntry']) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatListComponent);
    fixture.componentRef.setInput('chats$', chats$.asObservable());
  });

  function render(entries: ChatEntry[]): HTMLElement {
    chats$.next(entries);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function roots(element: HTMLElement): HTMLElement[] {
    return Array.from(element.querySelectorAll<HTMLElement>(':scope > app-chat-item'));
  }

  function answers(item: HTMLElement): HTMLElement[] {
    return Array.from(item.querySelectorAll<HTMLElement>(':scope > div > div:last-child > app-chat-item'));
  }

  function creator(item: HTMLElement): string | undefined {
    return item.querySelector('.chat-header span')?.textContent ?? undefined;
  }

  function answerCount(item: HTMLElement): string | undefined {
    return item.querySelector('.answer-count')?.textContent?.replace(/\s+/g, ' ').trim();
  }

  it('should show the root entries sorted by creation date', () => {
    expect(roots(render([newerRoot, olderRoot])).map(creator)).toEqual(['creator-older-root', 'creator-newer-root']);
  });

  it('should nest the answers sorted by creation date below their entry', () => {
    const element = render([laterAnswer, newerRoot, nestedAnswer, earlierAnswer, olderRoot]);
    const root = roots(element)[1];

    expect(answers(root).map(creator)).toEqual(['creator-earlier-answer', 'creator-later-answer']);
    expect(answers(answers(root)[1]).map(creator)).toEqual(['creator-nested-answer']);
    expect(answers(roots(element)[0])).toEqual([]);
  });

  it('should count all direct and indirect answers of an entry', () => {
    const element = render([newerRoot, laterAnswer, earlierAnswer, nestedAnswer, olderRoot]);
    const root = roots(element)[1];

    expect(answerCount(root)).toBe('3 chats.general.entry.answer.label');
    expect(answerCount(answers(root)[1])).toBe('1 chats.general.entry.answer.single.label');
    expect(answerCount(roots(element)[0])).toBeUndefined();
  });

  it('should update the entries when new chats arrive', () => {
    const element = render([olderRoot]);

    render([olderRoot, newerRoot]);

    expect(roots(element).map(creator)).toEqual(['creator-older-root', 'creator-newer-root']);
  });

  it('should not show entries without chats', () => {
    expect(render([]).querySelector('app-chat-item')).toBeNull();
  });
});
