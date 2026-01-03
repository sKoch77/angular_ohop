import { ChangeDetectionStrategy, Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ChatItemComponent } from '../chat-item/chat-item.component';
import { sort } from '../../../../../models/chats/chat-entry-sorting';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  templateUrl: './chat-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatTableModule, TranslateModule, ChatItemComponent],
})
export class ChatListComponent implements OnInit {
  @Input() chats$!: Observable<ChatEntry[]>;
  @Input() isPaddleMarket = true;
  displayedColumns: string[] = ['title'];
  dataSource!: MatTableDataSource<ChatEntry>;

  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.chats$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map(entities => sort(entities))
      )
      .subscribe(chatEntities => {
        this.dataSource = new MatTableDataSource<ChatEntry>(chatEntities);
      });
  }
}
