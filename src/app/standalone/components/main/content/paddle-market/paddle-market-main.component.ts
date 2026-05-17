import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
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
  selector: 'app-paddle-market-main',
  standalone: true,
  templateUrl: './paddle-market-main.component.html',
  imports: [
    CommonModule,
    TranslateModule,
    ChatEntryCreateComponent,
    ChatListComponent,
    PageHeaderComponent,
    PageSectionComponent,
  ],
})
export class PaddleMarketMainComponent implements OnInit {
  chats$!: Observable<ChatEntry[]>;
  user$!: Observable<User | undefined>;

  constructor(
    private authFacade: AuthFacade,
    private chatsFacade: ChatsFacade
  ) {}

  ngOnInit(): void {
    this.chatsFacade.loadChats();
    this.chats$ = this.chatsFacade.paddleMarketChats$;
    this.user$ = this.authFacade.user$;
  }
}
