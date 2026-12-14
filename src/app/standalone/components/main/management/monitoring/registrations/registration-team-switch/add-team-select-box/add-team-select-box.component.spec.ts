import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Team } from '../../../../../../../../models/teams/teams.model';
import { AddTeamSelectBoxComponent } from './add-team-select-box.component';

describe('AddTeamSelectBoxComponent', () => {
  const createTeams = (): Team[] => [
    { id: 'team-3', name: 'Wasserratten', club: 'SV Jena', registered: 'true' },
    { id: 'team-1', name: 'Drachenboot Jena', club: 'JKRV', registered: 'true' },
    { id: 'team-2', name: 'Paddelfreunde', club: 'TKV', registered: 'false' },
  ];

  let fixture: ComponentFixture<AddTeamSelectBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [AddTeamSelectBoxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddTeamSelectBoxComponent);
  });

  afterEach(() => fixture.destroy());

  function render(teams: Team[]): void {
    fixture.componentRef.setInput('teams', teams);
    fixture.detectChanges();
  }

  function trigger(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.custom-select');
  }

  function selectedName(): string | undefined {
    return trigger()?.querySelector('.custom-select-trigger span')?.textContent?.trim();
  }

  function options(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.custom-option'));
  }

  function openDropdown(): void {
    trigger()?.click();
    fixture.detectChanges();
  }

  function emittedTeamIds(): string[] {
    const values: string[] = [];
    fixture.componentInstance.selectedTeamId.subscribe(value => values.push(value));
    return values;
  }

  it('should preselect the alphabetically first team in a closed dropdown', () => {
    render(createTeams());

    expect(selectedName()).toBe('Drachenboot Jena');
    expect(trigger()?.getAttribute('aria-expanded')).toBe('false');
    expect(options()).toEqual([]);
  });

  it('should list the teams alphabetically and mark the selected one when opened', () => {
    render(createTeams());

    openDropdown();

    expect(trigger()?.getAttribute('aria-expanded')).toBe('true');
    expect(options().map(option => option.textContent?.trim())).toEqual([
      'Drachenboot Jena',
      'Paddelfreunde',
      'Wasserratten',
    ]);
    expect(options().map(option => option.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
  });

  it('should emit the id of the clicked team, show it and close the dropdown', () => {
    render(createTeams());
    const values = emittedTeamIds();
    openDropdown();

    options()[2].click();
    fixture.detectChanges();

    expect(values).toEqual(['team-3']);
    expect(selectedName()).toBe('Wasserratten');
    expect(options()).toEqual([]);
  });

  it('should support selecting a team with the keyboard', () => {
    render(createTeams());
    const values = emittedTeamIds();
    trigger()?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    fixture.detectChanges();

    options()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(values).toEqual(['team-2']);
    expect(selectedName()).toBe('Paddelfreunde');
  });

  it('should close the dropdown when clicking outside of the select box', () => {
    render(createTeams());
    openDropdown();

    document.body.click();
    fixture.detectChanges();

    expect(options()).toEqual([]);
  });

  it('should render nothing without teams', () => {
    render([]);

    expect(trigger()).toBeNull();
  });

  it('UC-004 BR-004: should not reorder the given teams', () => {
    const teams = createTeams();

    render(teams);

    expect(teams.map(team => team.id)).toEqual(['team-3', 'team-1', 'team-2']);
  });
});
