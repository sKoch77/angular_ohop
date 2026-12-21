import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { ChatEntry } from '../../../../../../models/chats/chat-entry.model';
import { ChatsMonitoringComponent } from './chats-monitoring.component';

describe('ChatsMonitoringComponent', () => {
  const daysAgo = (days: number): Date => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  };
  const createChat = (id: string, content: string, creationDate: Date, type: ChatEntry['type']): ChatEntry => ({
    id,
    content,
    creationDate,
    type,
    creator: 'max',
    reference: '',
    deep: 0,
  });

  const recentGuestBookChat = createChat('chat-1', 'Tolles Rennen!', daysAgo(10), 'CHAT');
  const oldGuestBookChat = createChat('chat-2', 'Alter Eintrag', daysAgo(120), 'CHAT');
  const recentOffer = createChat('offer-1', 'Biete Paddel', daysAgo(30), 'PADDLE_MARKET_OFFER');
  const recentSearch = createChat('search-1', 'Suche Boot', daysAgo(80), 'PADDLE_MARKET_SEARCH');
  const oldOffer = createChat('offer-2', 'Biete Schwimmweste', daysAgo(200), 'PADDLE_MARKET_OFFER');

  let fixture: ComponentFixture<ChatsMonitoringComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [ChatsMonitoringComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatsMonitoringComponent);
  });

  function sections(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('app-page-section'));
  }

  function subtitle(section: HTMLElement): string | undefined {
    return section.querySelector('app-page-section-title .subheader-text')?.innerHTML;
  }

  function contents(section: HTMLElement): string[] {
    return Array.from<HTMLTableRowElement>(section.querySelectorAll('app-chats-list tbody tr')).map(
      row => row.cells[0].textContent?.trim() ?? ''
    );
  }

  it('should show the guest book and the paddle market chats of the last three months', () => {
    fixture.componentRef.setInput('guestBookChats$', of([recentGuestBookChat, oldGuestBookChat]));
    fixture.componentRef.setInput('paddleMarketChats$', of([recentOffer, oldOffer, recentSearch]));
    fixture.detectChanges();

    const [guestBook, paddleMarket] = sections();
    expect(subtitle(guestBook)).toBe('monitoring.guestbook.title');
    expect(contents(guestBook)).toEqual(['Tolles Rennen!']);
    expect(subtitle(paddleMarket)).toBe('monitoring.paddlemarket.title');
    expect(contents(paddleMarket)).toEqual(['Biete Paddel', 'Suche Boot']);
  });

  it('should show a hint when there are no recent chats', () => {
    fixture.componentRef.setInput('guestBookChats$', of([oldGuestBookChat]));
    fixture.componentRef.setInput('paddleMarketChats$', of([]));
    fixture.detectChanges();

    sections().forEach(section => expect(contents(section)).toEqual(['general.table.elements.not-found']));
  });

  it('should show new chats once they are loaded', () => {
    const guestBookChats$ = new BehaviorSubject<ChatEntry[]>([]);
    fixture.componentRef.setInput('guestBookChats$', guestBookChats$);
    fixture.componentRef.setInput('paddleMarketChats$', of([]));
    fixture.detectChanges();

    guestBookChats$.next([recentGuestBookChat]);
    fixture.detectChanges();

    expect(contents(sections()[0])).toEqual(['Tolles Rennen!']);
  });
});
