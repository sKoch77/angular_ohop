import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { TranslateModule } from '@ngx-translate/core';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { Observable } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ChatEntryCreateComponent } from '../chat-entry-create/chat-entry-create.component';
import { User } from '../../../../../models/users/users.model';

@Component({
  selector: 'app-chat-item',
  standalone: true,
  templateUrl: './chat-item.component.html',
  imports: [CommonModule, NgbAccordionModule, TranslateModule, ChatEntryCreateComponent],
})
export class ChatItemComponent implements OnInit {
  @Input() item!: ChatEntry;
  user$!: Observable<User | undefined>;
  showCreateEntry = false;

  constructor(
    private chatFacade: ChatsFacade,
    private authFacade: AuthFacade
  ) {}

  ngOnInit(): void {
    this.user$ = this.authFacade.user$;
  }

  transformDate(date: Date): string {
    return new Date(date).toLocaleDateString('de-DE');
  }

  deleteChatEntry() {
    this.chatFacade.deleteChatEntry(this.item.id);
  }

  canBeAnswered(): boolean {
    return !(this.item.type === 'PADDLE_MARKET_OFFER' || this.item.type === 'PADDLE_MARKET_SEARCH');
  }

  getPaddingValue(): string {
    return this.item.deep ? `${this.item.deep * 30}px` : '0px';
  }

  toggleCreationSlot() {
    this.showCreateEntry = !this.showCreateEntry;
  }
}
