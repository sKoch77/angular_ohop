import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { Team } from '../../../../../models/teams/teams.model';
import { TeamsManagementComponent } from './teams-management.component';

describe('TeamsManagementComponent', () => {
  const teams: Team[] = [
    { id: 'team-1', name: 'Wikinger', club: 'KC Jena', registered: 'true' },
    { id: 'team-2', name: 'Piraten', club: 'SV Gera', registered: 'false' },
  ];

  let fixture: ComponentFixture<TeamsManagementComponent>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;

  beforeEach(async () => {
    teamsFacade = jasmine.createSpyObj<TeamsFacade>(
      'TeamsFacade',
      ['loadTeams', 'createTeam', 'updateTeam', 'deleteTeam'],
      { teams$: of(teams) }
    );

    await TestBed.configureTestingModule({
      imports: [TeamsManagementComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: TeamsFacade, useValue: teamsFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TeamsManagementComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function createButton(): HTMLButtonElement {
    return element().querySelector('app-page-header button') as HTMLButtonElement;
  }

  it('should load the teams', () => {
    expect(teamsFacade.loadTeams).toHaveBeenCalledTimes(1);
  });

  it('should show the page header and the list section', () => {
    expect(element().querySelector('app-page-header h1')?.textContent).toBe('teams.management.heading');
    expect(element().querySelector('app-page-header p')?.textContent).toBe('teams.management.description');
    expect(element().querySelector('app-page-section .subheader-text')?.textContent).toBe('teams.management.subtitle');
  });

  it('should show the teams of the facade in the list', () => {
    const names = Array.from(element().querySelectorAll('app-team-list tbody tr')).map(row =>
      row.querySelector('td')?.textContent?.trim()
    );

    expect(names).toEqual(['Wikinger', 'Piraten']);
  });

  it('should toggle the team creation form', () => {
    expect(element().querySelector('app-create-team')).toBeNull();

    createButton().click();
    fixture.detectChanges();

    expect(createButton().textContent?.trim()).toBe('teams.management.button.create');
    expect(element().querySelector('app-create-team')).not.toBeNull();

    createButton().click();
    fixture.detectChanges();

    expect(element().querySelector('app-create-team')).toBeNull();
  });

  it('should hide the team creation form when it is canceled', () => {
    createButton().click();
    fixture.detectChanges();

    (element().querySelector('app-create-team .btn-outline-secondary') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(element().querySelector('app-create-team')).toBeNull();
  });
});
