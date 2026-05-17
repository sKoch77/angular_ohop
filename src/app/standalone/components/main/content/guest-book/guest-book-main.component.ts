import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { User } from '../../../../../models/users/users.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { ChatEntryCreateComponent } from '../chat-entry-create/chat-entry-create.component';
import { ChatListComponent } from '../chat-list/chat-list.component';

@Component({
  selector: 'app-guest-book-main',
  standalone: true,
  templateUrl: './guest-book-main.component.html',
  imports: [
    CommonModule,
    NgbAccordionModule,
    TranslateModule,
    ChatEntryCreateComponent,
    ChatListComponent,
    PageHeaderComponent,
    PageSectionComponent,
  ],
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
