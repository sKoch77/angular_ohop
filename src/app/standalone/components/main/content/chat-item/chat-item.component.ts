import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { User } from '../../../../../models/users/users.model';
import { ChatEntryCreateComponent } from '../chat-entry-create/chat-entry-create.component';

@Component({
  selector: 'app-chat-item',
  standalone: true,
  templateUrl: './chat-item.component.html',
  styleUrls: ['./chat-item.component.scss'],
  imports: [CommonModule, TranslateModule, ChatEntryCreateComponent],
})
export class ChatItemComponent implements OnInit {
  @Input({ required: true }) item!: ChatEntry;
  @Input() answerCount!: number;
  user$!: Observable<User | undefined>;
  showCreateEntrySlot = false;
  showAnswers = true;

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

  getBackgroundColor(): string {
    // lighten($CORPORATE-BLUE_1, item.deep * 5%) - HSL-basiert wie SCSS
    // $CORPORATE-BLUE_1 = #0a1628 = hsl(216, 60%, 10%)
    const baseH = 216;
    const baseS = 60;
    const baseL = 10;
    const deep = this.item.deep || 0;
    const newL = Math.min(baseL + deep * 2, 100); // Lightness erhöhen, max 100%
    return `hsl(${baseH}, ${baseS}%, ${newL}%)`;
  }

  toggleCreationSlot() {
    this.showCreateEntrySlot = !this.showCreateEntrySlot;
  }

  toggleShowAnswers() {
    this.showAnswers = !this.showAnswers;
  }
}
