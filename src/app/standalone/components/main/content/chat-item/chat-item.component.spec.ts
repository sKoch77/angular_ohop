import { Component, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { User } from '../../../../../models/users/users.model';
import { ChatEntryCreateComponent } from '../chat-entry-create/chat-entry-create.component';
import { ChatItemComponent } from './chat-item.component';

@Component({ selector: 'app-chat-entry-create', standalone: true, template: '' })
class ChatEntryCreateStubComponent {
  canBeCancelled = input(false);
  parent = input<ChatEntry>();
  type = input<ChatEntry['type']>();
  currentUser = input<User>();
  terminated = output<boolean>();
}

@Component({
  standalone: true,
  imports: [ChatItemComponent],
  template: `<app-chat-item [item]="item" [answerCount]="1"><p class="projected">Antwort</p></app-chat-item>`,
})
class HostComponent {
  item: ChatEntry = {
    id: 'root',
    creator: 'anna',
    type: 'CHAT',
    content: 'Hallo',
    creationDate: new Date(2026, 5, 6),
    reference: '',
    deep: 0,
  };
}

describe('ChatItemComponent', () => {
  const entry: ChatEntry = {
    id: 'entry-1',
    creator: 'anna',
    type: 'CHAT',
    content: 'Tolles Rennen!',
    creationDate: new Date(2026, 5, 6, 12, 30),
    reference: '',
    deep: 0,
  };
  const member: User = { username: 'max', isAdmin: false, isMember: true };
  const admin: User = { username: 'admin', isAdmin: true, isMember: false };

  let fixture: ComponentFixture<ChatItemComponent>;
  let user$: BehaviorSubject<User | undefined>;
  let chatsFacade: jasmine.SpyObj<ChatsFacade>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);
    chatsFacade = jasmine.createSpyObj<ChatsFacade>('ChatsFacade', ['deleteChatEntry']);

    await TestBed.configureTestingModule({
      imports: [ChatItemComponent, HostComponent, TranslateModule.forRoot()],
      providers: [
        { provide: AuthFacade, useValue: { user$: user$.asObservable() } },
        { provide: ChatsFacade, useValue: chatsFacade },
      ],
    })
      .overrideComponent(ChatItemComponent, {
        remove: { imports: [ChatEntryCreateComponent] },
        add: { imports: [ChatEntryCreateStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ChatItemComponent);
  });

  function render(item: ChatEntry = entry, user?: User, answerCount?: number): HTMLElement {
    user$.next(user);
    fixture.componentRef.setInput('item', item);
    if (answerCount !== undefined) {
      fixture.componentRef.setInput('answerCount', answerCount);
    }
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function buttons(element: HTMLElement): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
  }

  function buttonTexts(element: HTMLElement): string[] {
    return buttons(element).map(button => button.textContent?.replace(/\s+/g, ' ').trim() ?? '');
  }

  function createStub(): ChatEntryCreateStubComponent | undefined {
    return fixture.debugElement.query(By.directive(ChatEntryCreateStubComponent))?.componentInstance;
  }

  function cssColor(color: string): string {
    const probe = document.createElement('div');
    probe.style.background = color;
    return probe.style.background;
  }

  describe('content', () => {
    it('should show the creator, the german creation date and the content', () => {
      const element = render();

      expect(element.querySelector('.chat-header span')?.textContent).toBe('anna');
      expect(element.querySelector('.entry-date')?.textContent?.trim()).toBe('6.6.2026');
      expect(element.querySelector('.chat-item-context-text')?.textContent).toBe('Tolles Rennen!');
    });

    it('should mark paddle market offers', () => {
      const badge = render({ ...entry, type: 'PADDLE_MARKET_OFFER' }).querySelector('.badge');

      expect(badge?.classList).toContain('bg-primary');
      expect(badge?.textContent?.trim()).toBe('chats.entry.type.paddle_market_offer');
    });

    it('should mark paddle market searches', () => {
      const badge = render({ ...entry, type: 'PADDLE_MARKET_SEARCH' }).querySelector('.badge');

      expect(badge?.classList).toContain('bg-success');
      expect(badge?.textContent?.trim()).toBe('chats.entry.type.paddle_market_search');
    });

    it('should not mark guest book entries', () => {
      expect(render().querySelector('.badge')?.textContent?.trim()).toBe('');
    });

    it('should show root entries without background color', () => {
      const slot = render().firstElementChild as HTMLElement;

      expect(slot.classList).toContain('entry-slot-root');
      expect(slot.style.background).toBe('');
    });

    it('should brighten the background of answers with their depth', () => {
      const slot = render({ ...entry, deep: 3 }).firstElementChild as HTMLElement;

      expect(slot.classList).toContain('entry-slot');
      expect(slot.style.background).toBe(cssColor('hsl(216, 60%, 16%)'));
    });
  });

  describe('actions', () => {
    it('should not offer actions to anonymous users', () => {
      expect(buttons(render(entry, undefined, 2))).toEqual([]);
    });

    it('should offer answering but not deleting to users without admin role', () => {
      expect(buttonTexts(render(entry, member))).toEqual(['chats.create.comment.answer.button']);
    });

    it('should delete the entry for admins', () => {
      const element = render(entry, admin);
      expect(buttonTexts(element)).toEqual(['chats.create.comment.answer.button', 'general.delete']);

      buttons(element)[1].click();

      expect(chatsFacade.deleteChatEntry).toHaveBeenCalledOnceWith('entry-1');
    });

    it('should open the answer form for the entry', () => {
      const element = render({ ...entry, type: 'PADDLE_MARKET_OFFER' }, member);

      buttons(element)[0].click();
      fixture.detectChanges();

      const form = createStub();
      expect(buttons(element)).toEqual([]);
      expect(form?.canBeCancelled()).toBeTrue();
      expect(form?.parent()).toEqual({ ...entry, type: 'PADDLE_MARKET_OFFER' });
      expect(form?.type()).toBe('PADDLE_MARKET_OFFER');
      expect(form?.currentUser()).toEqual(member);
    });

    it('should close the answer form when it terminates', () => {
      const element = render(entry, member);
      buttons(element)[0].click();
      fixture.detectChanges();

      createStub()?.terminated.emit(true);
      fixture.detectChanges();

      expect(createStub()).toBeUndefined();
      expect(buttonTexts(element)).toEqual(['chats.create.comment.answer.button']);
    });
  });

  describe('answers', () => {
    it('should not show an answer count without answers', () => {
      expect(render(entry, member, 0).querySelector('.answer-count')).toBeNull();
    });

    it('should show a single answer', () => {
      const count = render(entry, member, 1).querySelector('.answer-count');

      expect(count?.textContent?.replace(/\s+/g, ' ').trim()).toBe('1 chats.general.entry.answer.single.label');
    });

    it('should show multiple answers', () => {
      const count = render(entry, member, 3).querySelector('.answer-count');

      expect(count?.textContent?.replace(/\s+/g, ' ').trim()).toBe('3 chats.general.entry.answer.label');
    });

    it('should show projected answers by default', () => {
      const hostFixture = TestBed.createComponent(HostComponent);
      hostFixture.detectChanges();

      const projected = hostFixture.nativeElement.querySelector('.projected');
      expect(projected?.textContent).toBe('Antwort');
      expect(projected?.parentElement?.classList).not.toContain('d-none');
    });

    it('should collapse and expand the answers', () => {
      user$.next(member);
      const hostFixture = TestBed.createComponent(HostComponent);
      hostFixture.detectChanges();
      const element: HTMLElement = hostFixture.nativeElement;
      const toggle = element.querySelector<HTMLButtonElement>('.answer-count') as HTMLButtonElement;

      toggle.click();
      hostFixture.detectChanges();

      expect(element.querySelector('.projected')?.parentElement?.classList).toContain('d-none');
      expect(toggle.querySelector('i')?.classList).toContain('bi-arrows-expand');

      toggle.click();
      hostFixture.detectChanges();

      expect(element.querySelector('.projected')?.parentElement?.classList).not.toContain('d-none');
      expect(toggle.querySelector('i')?.classList).toContain('bi-arrows-collapse');
    });
  });
});
