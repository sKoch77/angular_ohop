import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Team } from '../../../../../../../../models/teams/teams.model';
import { AddTeamSelectBoxComponent } from './add-team-select-box.component';

describe('AddTeamSelectBoxComponent', () => {
  const teams: Team[] = [
    { id: 'team-1', name: 'Nixen', club: 'KC Jena', registered: 'false' },
    { id: 'team-2', name: 'Saale-Paddler', club: 'SV Halle', registered: 'false' },
    { id: 'team-3', name: 'Wikinger', club: 'RV Gera', registered: 'false' },
  ];

  let fixture: ComponentFixture<AddTeamSelectBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [AddTeamSelectBoxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddTeamSelectBoxComponent);
  });

  function render(teamList: Team[]): HTMLElement {
    fixture.componentRef.setInput('teams', teamList);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function combobox(element: HTMLElement): HTMLElement {
    return element.querySelector('[role="combobox"]') as HTMLElement;
  }

  function options(element: HTMLElement): HTMLElement[] {
    return Array.from(element.querySelectorAll<HTMLElement>('[role="option"]'));
  }

  function selectedName(element: HTMLElement): string | undefined {
    return element.querySelector('.custom-select-trigger span')?.textContent?.trim();
  }

  function openDropdown(element: HTMLElement): void {
    combobox(element).click();
    fixture.detectChanges();
  }

  function emittedIds(): string[] {
    const ids: string[] = [];
    fixture.componentInstance.selectedTeamId.subscribe(id => ids.push(id));
    return ids;
  }

  it('should preselect the first team with a closed dropdown', () => {
    const element = render(teams);

    expect(selectedName(element)).toBe('Nixen');
    expect(combobox(element).getAttribute('aria-expanded')).toBe('false');
    expect(options(element)).toEqual([]);
  });

  it('should list all teams and mark the selected one when opening the dropdown', () => {
    const element = render(teams);

    openDropdown(element);

    expect(combobox(element).getAttribute('aria-expanded')).toBe('true');
    expect(options(element).map(option => option.textContent?.trim())).toEqual(['Nixen', 'Saale-Paddler', 'Wikinger']);
    expect(options(element).map(option => option.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
  });

  it('should open the dropdown with the keyboard', () => {
    const element = render(teams);

    combobox(element).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(options(element).length).toBe(3);
  });

  it('should close the dropdown when clicking the select again', () => {
    const element = render(teams);
    openDropdown(element);

    openDropdown(element);

    expect(options(element)).toEqual([]);
  });

  it('should emit and show the chosen team and close the dropdown', () => {
    const element = render(teams);
    const ids = emittedIds();
    openDropdown(element);

    options(element)[2].click();
    fixture.detectChanges();

    expect(ids).toEqual(['team-3']);
    expect(selectedName(element)).toBe('Wikinger');
    expect(options(element)).toEqual([]);
  });

  it('should choose a team with the keyboard', () => {
    const element = render(teams);
    const ids = emittedIds();
    openDropdown(element);

    options(element)[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(ids).toEqual(['team-2']);
    expect(selectedName(element)).toBe('Saale-Paddler');
  });

  it('should close the dropdown when clicking outside', () => {
    const element = render(teams);
    openDropdown(element);

    document.body.click();
    fixture.detectChanges();

    expect(options(element)).toEqual([]);
  });

  it('should render nothing without teams', () => {
    expect(combobox(render([]))).toBeNull();
  });

  it('should keep rendering nothing when the teams arrive after initialization', () => {
    render([]);

    expect(combobox(render(teams))).toBeNull();
  });
});
