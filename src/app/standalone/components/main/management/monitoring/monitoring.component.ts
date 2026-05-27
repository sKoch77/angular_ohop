import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { RaceRegistration } from '../../../../../models/race-registrations/race-registrations.model';
import { Race } from '../../../../../models/races/races.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { ChatsMonitoringComponent } from './chats/chats-monitoring.component';
import { MetricsMonitoringComponent } from './metrics/metrics-monitoring.component';
import { RegistrationCreateComponent } from './registrations/registration-create/registration-create.component';
import { RegistrationsMonitoringComponent } from './registrations/registrations-monitoring.component';

@Component({
  selector: 'app-monitoring',
  standalone: true,
  templateUrl: './monitoring.component.html',
  styleUrls: ['./monitoring.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    ChatsMonitoringComponent,
    RegistrationCreateComponent,
    RegistrationsMonitoringComponent,
    MetricsMonitoringComponent,
    PageHeaderComponent,
    PageSectionComponent,
  ],
})
export class MonitoringComponent implements OnInit {
  raceRegistrations$!: Observable<RaceRegistration[] | undefined>;
  currentRace$!: Observable<Race | undefined>;
  paddleMarketChats$!: Observable<ChatEntry[]>;
  guestBookChats$!: Observable<ChatEntry[]>;

  createRegistrationVisible = false;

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

  toggleCreateRegistrationComponent() {
    this.createRegistrationVisible = !this.createRegistrationVisible;
  }
}
