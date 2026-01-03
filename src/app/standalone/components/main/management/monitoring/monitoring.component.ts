import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ChatsMonitoringComponent } from './chats/chats-monitoring.component';
import { RegistrationsMonitoringComponent } from './registrations/registrations-monitoring.component';
import { Observable } from 'rxjs';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { MetricsMonitoringComponent } from './metrics/metrics-monitoring.component';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { RaceRegistration } from '../../../../../models/race-registrations/race-registrations.model';
import { Race } from '../../../../../models/races/races.model';

@Component({
  selector: 'app-monitoring',
  standalone: true,
  templateUrl: './monitoring.component.html',
  styleUrls: ['./monitoring.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    ChatsMonitoringComponent,
    RegistrationsMonitoringComponent,
    MetricsMonitoringComponent,
  ],
})
export class MonitoringComponent implements OnInit {
  raceRegistrations$!: Observable<RaceRegistration[] | undefined>;
  currentRace$!: Observable<Race | undefined>;
  paddleMarketChats$!: Observable<ChatEntry[]>;
  guestBookChats$!: Observable<ChatEntry[]>;

  constructor(
    private chatsFacade: ChatsFacade,
    private racesFacade: RacesFacade,
    private teamsFacade: TeamsFacade
  ) {
    this.racesFacade.loadRaceRegistrations();
    this.teamsFacade.loadTeams();
    this.racesFacade.loadRaces();
    this.chatsFacade.loadChats();
  }

  ngOnInit(): void {
    this.raceRegistrations$ = this.racesFacade.raceRegistrations$;
    this.currentRace$ = this.racesFacade.currentRace$;
    this.paddleMarketChats$ = this.chatsFacade.paddleMarketChats$;
    this.guestBookChats$ = this.chatsFacade.chatChats$;
  }
}
