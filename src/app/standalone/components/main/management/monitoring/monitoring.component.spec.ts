import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { ChatsFacade } from '../../../../../core/facades/chats.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { ChatEntry } from '../../../../../models/chats/chat-entry.model';
import { RaceRegistration } from '../../../../../models/race-registrations/race-registrations.model';
import { Race } from '../../../../../models/races/races.model';
import { ChatsMonitoringComponent } from './chats/chats-monitoring.component';
import { MetricsMonitoringComponent } from './metrics/metrics-monitoring.component';
import { MonitoringComponent } from './monitoring.component';
import { RegistrationCreateComponent } from './registrations/registration-create/registration-create.component';
import { RegistrationsMonitoringComponent } from './registrations/registrations-monitoring.component';

@Component({
  selector: 'app-metrics-monitoring',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class MetricsMonitoringStubComponent {}

@Component({
  selector: 'app-registration-create',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class RegistrationCreateStubComponent {
  terminated = output<boolean>();
}

@Component({
  selector: 'app-registrations-monitoring',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class RegistrationsMonitoringStubComponent {
  raceRegistrations$ = input<Observable<RaceRegistration[] | undefined>>();
  currentRace$ = input<Observable<Race | undefined>>();
}

@Component({
  selector: 'app-chats-monitoring',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class ChatsMonitoringStubComponent {
  paddleMarketChats$ = input<Observable<ChatEntry[]>>();
  guestBookChats$ = input<Observable<ChatEntry[]>>();
}

describe('MonitoringComponent', () => {
  const raceRegistrations$ = of<RaceRegistration[]>([]);
  const currentRace$ = of<Race>({ id: 'race-2026', year: 2026, status: 'READY_TO_START' });
  const paddleMarketChats$ = of<ChatEntry[]>([]);
  const chatChats$ = of<ChatEntry[]>([]);

  let fixture: ComponentFixture<MonitoringComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let chatsFacade: jasmine.SpyObj<ChatsFacade>;

  beforeEach(async () => {
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['loadRaceRegistrations', 'loadRaces'], {
      raceRegistrations$,
      currentRace$,
    });
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['loadTeams']);
    chatsFacade = jasmine.createSpyObj<ChatsFacade>('ChatsFacade', ['loadChats'], { paddleMarketChats$, chatChats$ });

    await TestBed.configureTestingModule({
      imports: [MonitoringComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: RacesFacade, useValue: racesFacade },
        { provide: TeamsFacade, useValue: teamsFacade },
        { provide: ChatsFacade, useValue: chatsFacade },
      ],
    })
      .overrideComponent(MonitoringComponent, {
        remove: {
          imports: [
            MetricsMonitoringComponent,
            RegistrationCreateComponent,
            RegistrationsMonitoringComponent,
            ChatsMonitoringComponent,
          ],
        },
        add: {
          imports: [
            MetricsMonitoringStubComponent,
            RegistrationCreateStubComponent,
            RegistrationsMonitoringStubComponent,
            ChatsMonitoringStubComponent,
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MonitoringComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function stub<T>(type: new (...args: never[]) => T): T | undefined {
    return fixture.debugElement.query(By.directive(type))?.componentInstance;
  }

  function toggleRegistrationForm(): void {
    element().querySelector<HTMLButtonElement>('app-page-header button')?.click();
    fixture.detectChanges();
  }

  it('should load registrations, teams, races and chats', () => {
    expect(racesFacade.loadRaceRegistrations).toHaveBeenCalledTimes(1);
    expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
    expect(racesFacade.loadRaces).toHaveBeenCalledTimes(1);
    expect(chatsFacade.loadChats).toHaveBeenCalledTimes(1);
  });

  it('should show the page header with the metrics', () => {
    expect(element().querySelector('app-page-header h1')?.textContent).toBe('monitoring.title');
    expect(element().querySelector('app-page-header .breadcrumb-item.active')?.textContent).toBe('monitoring.title');
    expect(element().querySelector('app-page-header p')?.innerHTML).toBe('monitoring.description');
    expect(element().querySelector('app-page-header app-metrics-monitoring')).not.toBeNull();
  });

  it('should show the registrations of the current race in their own section', () => {
    const section = element().querySelector('app-registrations-monitoring')?.closest('app-page-section');

    expect(section?.querySelector('app-page-section-title')?.textContent?.trim()).toBe(
      'race.registration.table.subtitle'
    );
    expect(stub(RegistrationsMonitoringStubComponent)?.raceRegistrations$()).toBe(raceRegistrations$);
    expect(stub(RegistrationsMonitoringStubComponent)?.currentRace$()).toBe(currentRace$);
  });

  it('should pass the paddle market and guest book chats to the chat monitoring', () => {
    expect(stub(ChatsMonitoringStubComponent)?.paddleMarketChats$()).toBe(paddleMarketChats$);
    expect(stub(ChatsMonitoringStubComponent)?.guestBookChats$()).toBe(chatChats$);
  });

  it('should hide the registration form initially', () => {
    expect(element().querySelector('app-page-header button')?.textContent?.trim()).toBe(
      'race.registration.button.online.start'
    );
    expect(stub(RegistrationCreateStubComponent)).toBeUndefined();
  });

  it('should show and hide the registration form with the button', () => {
    toggleRegistrationForm();
    expect(stub(RegistrationCreateStubComponent)).toBeDefined();

    toggleRegistrationForm();
    expect(stub(RegistrationCreateStubComponent)).toBeUndefined();
  });

  it('should hide the registration form when it is finished', () => {
    toggleRegistrationForm();

    stub(RegistrationCreateStubComponent)?.terminated.emit(true);
    fixture.detectChanges();

    expect(stub(RegistrationCreateStubComponent)).toBeUndefined();
  });
});
