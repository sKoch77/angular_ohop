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
import { GuestBookMainComponent } from './guest-book-main.component';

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

describe('GuestBookMainComponent', () => {
  const user: User = { username: 'max', isAdmin: false, isMember: false };
  const entries: ChatEntry[] = [
    {
      id: 'second',
      creator: 'anna',
      type: 'CHAT',
      content: 'Bis nächstes Jahr!',
      creationDate: new Date(2026, 5, 7),
      reference: '',
      deep: 0,
    },
    {
      id: 'first',
      creator: 'ben',
      type: 'CHAT',
      content: 'Tolles Rennen!',
      creationDate: new Date(2026, 5, 6),
      reference: '',
      deep: 0,
    },
  ];

  let fixture: ComponentFixture<GuestBookMainComponent>;
  let chatsFacade: jasmine.SpyObj<ChatsFacade>;
  let user$: BehaviorSubject<User | undefined>;
  let chatChats$: BehaviorSubject<ChatEntry[]>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);
    chatChats$ = new BehaviorSubject<ChatEntry[]>(entries);
    chatsFacade = jasmine.createSpyObj<ChatsFacade>('ChatsFacade', ['loadChats', 'deleteChatEntry'], {
      chatChats$: chatChats$.asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [GuestBookMainComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: AuthFacade, useValue: { user$: user$.asObservable() } },
        { provide: ChatsFacade, useValue: chatsFacade },
      ],
    })
      .overrideComponent(GuestBookMainComponent, {
        remove: { imports: [ChatEntryCreateComponent] },
        add: { imports: [ChatEntryCreateStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(GuestBookMainComponent);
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

  it('should show the guest book page header', () => {
    expect(render().querySelector('app-page-header h1')?.textContent).toBe('chats.guest-book.title');
  });

  it('should show the guest book entries sorted by creation date', () => {
    const contents = Array.from(render().querySelectorAll('app-chat-list .chat-item-context-text')).map(
      content => content.textContent
    );

    expect(contents).toEqual(['Tolles Rennen!', 'Bis nächstes Jahr!']);
  });

  it('should hide the form for new entries from anonymous users', () => {
    const element = render();

    expect(createForm()).toBeUndefined();
    expect(sectionTitles(element)).toEqual(['chats.guest-book.table.title']);
  });

  it('should show the form for new guest book entries to logged in users', () => {
    const element = render(user);

    expect(sectionTitles(element)).toEqual(['chats.general.entry.new.title', 'chats.guest-book.table.title']);
    expect(createForm()?.type()).toBe('CHAT');
    expect(createForm()?.currentUser()).toEqual(user);
  });

  it('should hide the form after the user logged out', () => {
    render(user);

    render(undefined);

    expect(createForm()).toBeUndefined();
  });
});
