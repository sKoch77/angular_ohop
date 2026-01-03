import { Component, OnInit } from '@angular/core';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { Observable } from 'rxjs';
import { ChatEntryCreateComponent } from '../chat-entry-create/chat-entry-create.component';
import { ChatListComponent } from '../chat-list/chat-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { CommonModule } from '@angular/common';
import { User } from '../../../../../models/users/users.model';

@Component({
  selector: 'app-guest-book-main',
  standalone: true,
  templateUrl: './guest-book-main.component.html',
  styleUrls: ['./guest-book-main.component.scss'],
  imports: [CommonModule, NgbAccordionModule, TranslateModule, ChatEntryCreateComponent, ChatListComponent],
})
export class GuestBookMainComponent implements OnInit {
  chats$!: Observable<ChatEntry[]>;
  user$!: Observable<User | undefined>;

  constructor(
    private authFacade: AuthFacade,
    private chatsFacade: ChatsFacade
  ) {}

  ngOnInit(): void {
    this.chatsFacade.loadChats();
    this.chats$ = this.chatsFacade.chatChats$;
    this.user$ = this.authFacade.user$;
  }
}
