import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { User } from '../../../../../models/users/users.model';
import { ChatEntryCreateComponent } from './chat-entry-create.component';

describe('ChatEntryCreateComponent', () => {
  const user: User = { username: 'max', isAdmin: false, isMember: false };
  const parent: ChatEntry = {
    id: 'parent-1',
    creator: 'anna',
    type: 'CHAT',
    content: 'Tolles Rennen!',
    creationDate: new Date(2026, 5, 6),
    reference: '',
    deep: 1,
  };

  let fixture: ComponentFixture<ChatEntryCreateComponent>;
  let chatsFacade: jasmine.SpyObj<ChatsFacade>;

  beforeEach(async () => {
    chatsFacade = jasmine.createSpyObj<ChatsFacade>('ChatsFacade', ['createChatEntry']);

    await TestBed.configureTestingModule({
      imports: [ChatEntryCreateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: ChatsFacade, useValue: chatsFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatEntryCreateComponent);
  });

  function render(inputs: Partial<Record<keyof ChatEntryCreateComponent, unknown>> = {}): HTMLElement {
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function creatorInput(element: HTMLElement): HTMLInputElement {
    return element.querySelector('input') as HTMLInputElement;
  }

  function contentTextarea(element: HTMLElement): HTMLTextAreaElement {
    return element.querySelector('textarea') as HTMLTextAreaElement;
  }

  function typeSelect(element: HTMLElement): HTMLSelectElement | null {
    return element.querySelector('select');
  }

  function buttons(element: HTMLElement): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('form > div > button'));
  }

  function enter(control: HTMLInputElement | HTMLTextAreaElement, value: string): void {
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function selectType(element: HTMLElement, label: string): void {
    const select = typeSelect(element) as HTMLSelectElement;
    select.selectedIndex = Array.from(select.options).findIndex(option => option.textContent?.trim() === label);
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function terminatedValues(): boolean[] {
    const values: boolean[] = [];
    fixture.componentInstance.terminated.subscribe(value => values.push(value));
    return values;
  }

  describe('guest book entry', () => {
    it('should prefill the creator with the username of the current user', () => {
      const element = render({ type: 'CHAT', currentUser: user });

      expect(creatorInput(element).value).toBe('max');
      expect(contentTextarea(element).value).toBe('');
      expect(typeSelect(element)).toBeNull();
    });

    it('should prefill the creator with anonym without current user', () => {
      expect(creatorInput(render({ type: 'CHAT' })).value).toBe('anonym');
    });

    it('should disable the submit button until a content was entered', () => {
      const element = render({ type: 'CHAT', currentUser: user });
      const submit = buttons(element)[0];

      expect(submit.disabled).toBeTrue();

      enter(contentTextarea(element), 'Hallo zusammen');

      expect(submit.disabled).toBeFalse();
    });

    it('should show the number of entered symbols', async () => {
      const element = render({ type: 'CHAT', currentUser: user });

      enter(contentTextarea(element), 'Hallo');
      await fixture.whenStable();
      fixture.detectChanges();

      expect(element.querySelector('.formly-textarea-counter')?.textContent).toContain('5/1500 general.symbols');
    });

    it('should not allow changing the prefilled creator', () => {
      expect(creatorInput(render({ type: 'CHAT', currentUser: user })).readOnly).toBeTrue();
    });

    it('should create a root entry with the entered data and emit terminated', () => {
      const element = render({ type: 'CHAT', currentUser: user });
      const values = terminatedValues();
      enter(contentTextarea(element), 'Hallo zusammen');

      buttons(element)[0].click();

      expect(chatsFacade.createChatEntry).toHaveBeenCalledOnceWith({
        creator: 'max',
        content: 'Hallo zusammen',
        type: 'CHAT',
        reference: '',
        id: '',
        deep: 0,
        creationDate: jasmine.any(Date),
      });
      expect(values).toEqual([true]);
    });

    it('should clear the content after submitting', () => {
      const element = render({ type: 'CHAT', currentUser: user });
      enter(contentTextarea(element), 'Hallo zusammen');

      buttons(element)[0].click();
      fixture.detectChanges();

      expect(contentTextarea(element).value).toBe('');
      expect(buttons(element)[0].disabled).toBeTrue();
    });

    it('should keep the prefilled creator after submitting', () => {
      const element = render({ type: 'CHAT', currentUser: user });
      enter(contentTextarea(element), 'Hallo zusammen');
      buttons(element)[0].click();
      fixture.detectChanges();

      enter(contentTextarea(element), 'Noch ein Eintrag');
      buttons(element)[0].click();

      expect(creatorInput(element).value).toBe('max');
      expect(chatsFacade.createChatEntry).toHaveBeenCalledWith(
        jasmine.objectContaining<ChatEntry>({ creator: 'max', type: 'CHAT', content: 'Noch ein Eintrag' })
      );
    });
  });

  describe('answer', () => {
    it('should create an answer referencing the parent one level deeper', () => {
      const element = render({ type: 'CHAT', currentUser: user, parent });
      enter(contentTextarea(element), 'Finde ich auch');

      buttons(element)[0].click();

      expect(chatsFacade.createChatEntry).toHaveBeenCalledOnceWith(
        jasmine.objectContaining<ChatEntry>({ reference: 'parent-1', deep: 2, content: 'Finde ich auch' })
      );
    });

    it('should highlight the form as answer', () => {
      expect(render({ type: 'CHAT', parent }).querySelector('.create-entry-slot')?.classList).toContain(
        'answer-border'
      );
    });

    it('should not highlight the form without parent', () => {
      expect(render({ type: 'CHAT' }).querySelector('.create-entry-slot')?.classList).not.toContain('answer-border');
    });
  });

  describe('paddle market entry', () => {
    it('should let the user choose between offer and search', () => {
      const element = render({ currentUser: user });
      const select = typeSelect(element);

      expect(creatorInput(element).readOnly).toBeTrue();
      expect(Array.from(select?.options ?? []).map(option => option.textContent?.trim())).toContain(
        'chats.entry.type.paddle_market_offer'
      );
      expect(Array.from(select?.options ?? []).map(option => option.textContent?.trim())).toContain(
        'chats.entry.type.paddle_market_search'
      );
    });

    it('should require a type', () => {
      const element = render({ currentUser: user });

      enter(contentTextarea(element), 'Suche Paddel');

      expect(buttons(element)[0].disabled).toBeTrue();
    });

    it('should create an entry with the selected type', () => {
      const element = render({ currentUser: user });
      selectType(element, 'chats.entry.type.paddle_market_search');
      enter(contentTextarea(element), 'Suche Paddel');

      buttons(element)[0].click();

      expect(chatsFacade.createChatEntry).toHaveBeenCalledOnceWith(
        jasmine.objectContaining<ChatEntry>({
          creator: 'max',
          type: 'PADDLE_MARKET_SEARCH',
          content: 'Suche Paddel',
        })
      );
    });

    it('should keep the prefilled type after submitting', () => {
      const element = render({ type: 'PADDLE_MARKET_OFFER', currentUser: user });
      enter(contentTextarea(element), 'Biete Paddel');

      buttons(element)[0].click();
      fixture.detectChanges();

      expect(creatorInput(element).value).toBe('max');
      expect(typeSelect(element)?.selectedOptions[0]?.textContent?.trim()).toBe('chats.entry.type.paddle_market_offer');
      expect(contentTextarea(element).value).toBe('');
    });
  });

  describe('cancel', () => {
    it('should not offer canceling by default', () => {
      expect(buttons(render({ type: 'CHAT' })).length).toBe(1);
    });

    it('should emit terminated without creating an entry when canceling', () => {
      const element = render({ type: 'CHAT', currentUser: user, canBeCancelled: true });
      const values = terminatedValues();
      enter(contentTextarea(element), 'Doch nicht');

      const cancel = buttons(element)[1];
      expect(cancel.textContent?.trim()).toBe('general.cancel');
      cancel.click();
      fixture.detectChanges();

      expect(values).toEqual([true]);
      expect(chatsFacade.createChatEntry).not.toHaveBeenCalled();
      expect(contentTextarea(element).value).toBe('');
      expect(creatorInput(element).value).toBe('max');
    });
  });
});
