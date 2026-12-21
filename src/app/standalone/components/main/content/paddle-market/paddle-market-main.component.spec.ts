import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { User } from '../../../../../models/users/users.model';
import { ChatEntryCreateComponent } from '../chat-entry-create/chat-entry-create.component';
import { PaddleMarketMainComponent } from './paddle-market-main.component';

@Component({
  selector: 'app-chat-entry-create',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class ChatEntryCreateStubComponent {
  type = input<ChatEntry['type']>();
  currentUser = input<User>();
}

describe('PaddleMarketMainComponent', () => {
  const user: User = { username: 'max', isAdmin: false, isMember: false };
  const entries: ChatEntry[] = [
    {
      id: 'search',
      creator: 'anna',
      type: 'PADDLE_MARKET_SEARCH',
      content: 'Suche Steuermann',
      creationDate: new Date(2026, 5, 7),
      reference: '',
      deep: 0,
    },
    {
      id: 'offer',
      creator: 'ben',
      type: 'PADDLE_MARKET_OFFER',
      content: 'Biete Paddel',
      creationDate: new Date(2026, 5, 6),
      reference: '',
      deep: 0,
    },
  ];

  let fixture: ComponentFixture<PaddleMarketMainComponent>;
  let chatsFacade: jasmine.SpyObj<ChatsFacade>;
  let user$: BehaviorSubject<User | undefined>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);
    chatsFacade = jasmine.createSpyObj<ChatsFacade>('ChatsFacade', ['loadChats', 'deleteChatEntry'], {
      paddleMarketChats$: new BehaviorSubject<ChatEntry[]>(entries).asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [PaddleMarketMainComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: AuthFacade, useValue: { user$: user$.asObservable() } },
        { provide: ChatsFacade, useValue: chatsFacade },
      ],
    })
      .overrideComponent(PaddleMarketMainComponent, {
        remove: { imports: [ChatEntryCreateComponent] },
        add: { imports: [ChatEntryCreateStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(PaddleMarketMainComponent);
  });

  function render(currentUser?: User): HTMLElement {
    user$.next(currentUser);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function createForm(): ChatEntryCreateStubComponent | undefined {
    return fixture.debugElement.query(By.directive(ChatEntryCreateStubComponent))?.componentInstance;
  }

  function sectionTitles(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('section .subheader-text')).map(title => title.textContent ?? '');
  }

  it('should load the chats', () => {
    render();

    expect(chatsFacade.loadChats).toHaveBeenCalledTimes(1);
  });

  it('should show the paddle market page header', () => {
    expect(render().querySelector('app-page-header h1')?.textContent).toBe('chats.paddler-exchange.title');
  });

  it('should show the offers and searches sorted by creation date', () => {
    const element = render();
    const contents = Array.from(element.querySelectorAll('app-chat-list .chat-item-context-text')).map(
      content => content.textContent
    );
    const badges = Array.from(element.querySelectorAll('app-chat-list .badge')).map(badge => badge.textContent?.trim());

    expect(contents).toEqual(['Biete Paddel', 'Suche Steuermann']);
    expect(badges).toEqual(['chats.entry.type.paddle_market_offer', 'chats.entry.type.paddle_market_search']);
  });

  it('should hide the form for new entries from anonymous users', () => {
    const element = render();

    expect(createForm()).toBeUndefined();
    expect(sectionTitles(element)).toEqual(['chats.paddler-exchange.table.title']);
  });

  it('should show the form for new entries without preset type to logged in users', () => {
    const element = render(user);

    expect(sectionTitles(element)).toEqual(['chats.general.entry.new.title', 'chats.paddler-exchange.table.title']);
    expect(createForm()?.type()).toBeUndefined();
    expect(createForm()?.currentUser()).toEqual(user);
  });
});
