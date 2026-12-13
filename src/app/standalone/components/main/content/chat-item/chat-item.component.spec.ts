import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { ChatItemComponent } from './chat-item.component';

describe('ChatItemComponent', () => {
  describe('UC-001: Theme wählen', () => {
    const initialTheme = document.documentElement.getAttribute('data-theme');
    let fixture: ComponentFixture<ChatItemComponent>;

    const entry: ChatEntry = {
      creator: 'Max Mustermann',
      type: 'CHAT',
      content: 'Wir sind wieder dabei!',
      creationDate: new Date('2026-10-11T10:00:00Z'),
      reference: '',
      id: 'chat-1',
      deep: 0,
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ChatItemComponent],
        providers: [
          provideTranslateService(),
          { provide: AuthFacade, useValue: { user$: of(undefined) } },
          { provide: ChatsFacade, useValue: jasmine.createSpyObj<ChatsFacade>('ChatsFacade', ['deleteChatEntry']) },
        ],
      }).compileComponents();
    });

    afterEach(() => {
      if (initialTheme) {
        document.documentElement.setAttribute('data-theme', initialTheme);
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    });

    function backgroundIn(theme: string, deep: number): string {
      document.documentElement.setAttribute('data-theme', theme);
      fixture = TestBed.createComponent(ChatItemComponent);
      fixture.componentRef.setInput('item', { ...entry, deep });
      fixture.detectChanges();
      return getComputedStyle(fixture.nativeElement.firstElementChild as HTMLElement).backgroundColor;
    }

    /** The colour the browser computes for a CSS colour value. */
    function computed(color: string): string {
      const reference = document.createElement('div');
      reference.style.backgroundColor = color;
      document.body.appendChild(reference);
      const value = getComputedStyle(reference).backgroundColor;
      reference.remove();
      return value;
    }

    it('BR-003: should show a reply of the second level in Theme Light 4 % darker than 97 % (OQ-015)', () => {
      expect(backgroundIn('light', 2)).toBe(computed('hsl(216, 60%, 93%)'));
    });

    it('BR-003: should show a reply of the second level in Theme Dark 4 % lighter than 10 % (C-003)', () => {
      expect(backgroundIn('dark', 2)).toBe(computed('hsl(216, 60%, 14%)'));
    });

    it('BR-003: should not set a computed background on an entry that is no reply', () => {
      backgroundIn('light', 0);

      expect((fixture.nativeElement.firstElementChild as HTMLElement).style.background).toBe('');
    });
  });
});
