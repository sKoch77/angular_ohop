import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Race } from '../../../../../../../models/races/races.model';
import { ResultsOverviewSelectBoxComponent } from './results-overview-select-box.component';

describe('ResultsOverviewSelectBoxComponent', () => {
  const races: Race[] = [
    { id: 'race-2025', year: 2025, status: 'FINISHED' },
    { id: 'race-2024', year: 2024, status: 'FINISHED' },
    { id: 'race-2023', year: 2023, status: 'FINISHED' },
  ];

  let fixture: ComponentFixture<ResultsOverviewSelectBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [ResultsOverviewSelectBoxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsOverviewSelectBoxComponent);
  });

  function render(data: Race[] = races): HTMLElement {
    fixture.componentRef.setInput('races', data);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function combobox(): HTMLElement {
    return fixture.nativeElement.querySelector('[role="combobox"]');
  }

  function options(): HTMLElement[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="option"]'));
  }

  function selectedYear(): string | undefined {
    return combobox().querySelector('.custom-select-trigger span')?.textContent?.trim();
  }

  function openDropdown(): void {
    combobox().click();
    fixture.detectChanges();
  }

  function emittedIds(): string[] {
    const ids: string[] = [];
    fixture.componentInstance.selectedRaceId.subscribe(id => ids.push(id));
    return ids;
  }

  it('should preselect the first race and keep the dropdown closed', () => {
    render();

    expect(selectedYear()).toBe('2025');
    expect(combobox().getAttribute('aria-expanded')).toBe('false');
    expect(options().length).toBe(0);
  });

  it('should render nothing without races', () => {
    expect(render([]).querySelector('[role="combobox"]')).toBeNull();
  });

  it('should list all race years and mark the selected race when opened', () => {
    render();

    openDropdown();

    expect(combobox().getAttribute('aria-expanded')).toBe('true');
    expect(options().map(option => option.textContent?.trim())).toEqual(['2025', '2024', '2023']);
    expect(options().map(option => option.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
    expect(options()[0].classList).toContain('selected');
    expect(combobox().querySelector('.bi-chevron-down')?.classList).toContain('open');
  });

  it('should close the dropdown when clicking the combobox again', () => {
    render();
    openDropdown();

    openDropdown();

    expect(options().length).toBe(0);
  });

  it('should toggle the dropdown with the enter and space keys', () => {
    render();

    combobox().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(options().length).toBe(3);

    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    combobox().dispatchEvent(space);
    fixture.detectChanges();
    expect(options().length).toBe(0);
    expect(space.defaultPrevented).toBeTrue();
  });

  it('should emit the id of the clicked race, show its year and close the dropdown', () => {
    render();
    const ids = emittedIds();
    openDropdown();

    options()[2].click();
    fixture.detectChanges();

    expect(ids).toEqual(['race-2023']);
    expect(selectedYear()).toBe('2023');
    expect(options().length).toBe(0);
  });

  it('should select a race with the keyboard', () => {
    render();
    const ids = emittedIds();
    openDropdown();

    options()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(ids).toEqual(['race-2024']);
    expect(selectedYear()).toBe('2024');
  });

  it('should mark the newly selected race when reopened', () => {
    render();
    openDropdown();
    options()[1].click();
    fixture.detectChanges();

    openDropdown();

    expect(options().map(option => option.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
  });

  it('should close the dropdown when clicking outside of the component', () => {
    render();
    openDropdown();

    document.body.click();
    fixture.detectChanges();

    expect(options().length).toBe(0);
  });
});
