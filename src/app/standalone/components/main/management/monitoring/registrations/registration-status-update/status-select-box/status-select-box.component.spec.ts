import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { RaceRegistrationStatus } from '../../../../../../../../models/race-registrations/race-registrations.model';
import { StatusSelectBoxComponent } from './status-select-box.component';

describe('StatusSelectBoxComponent', () => {
  let fixture: ComponentFixture<StatusSelectBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [StatusSelectBoxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusSelectBoxComponent);
  });

  afterEach(() => fixture.destroy());

  function render(currentStatus: RaceRegistrationStatus): void {
    fixture.componentRef.setInput('currentStatus', currentStatus);
    fixture.detectChanges();
  }

  function trigger(): HTMLElement {
    return fixture.nativeElement.querySelector('.custom-select');
  }

  function selectedLabel(): string | undefined {
    return trigger().querySelector('.custom-select-trigger span')?.textContent?.trim();
  }

  function options(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.custom-option'));
  }

  function openDropdown(): void {
    trigger().click();
    fixture.detectChanges();
  }

  function emittedStatuses(): RaceRegistrationStatus[] {
    const values: RaceRegistrationStatus[] = [];
    fixture.componentInstance.selectStatus.subscribe(value => values.push(value));
    return values;
  }

  it('should show the translated current status in a closed dropdown', () => {
    render('APPROVED');

    expect(selectedLabel()).toBe('race.registration.status.approved');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(options()).toEqual([]);
  });

  it('should list all statuses and mark the current one when opened', () => {
    render('OBSOLETE');

    openDropdown();

    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(trigger().querySelector('.bi-chevron-down')?.classList).toContain('open');
    expect(options().map(option => option.textContent?.trim())).toEqual([
      'race.registration.status.new',
      'race.registration.status.approved',
      'race.registration.status.obsolete',
    ]);
    expect(options().map(option => option.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true']);
  });

  it('should close the dropdown when clicking the trigger again', () => {
    render('NEW');
    openDropdown();

    openDropdown();

    expect(options()).toEqual([]);
  });

  it('should emit and show the clicked status and close the dropdown', () => {
    render('NEW');
    const values = emittedStatuses();
    openDropdown();

    options()[1].click();
    fixture.detectChanges();

    expect(values).toEqual(['APPROVED']);
    expect(selectedLabel()).toBe('race.registration.status.approved');
    expect(options()).toEqual([]);
  });

  it('should support selecting a status with the keyboard', () => {
    render('NEW');
    const values = emittedStatuses();
    trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    options()[2].dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    fixture.detectChanges();

    expect(values).toEqual(['OBSOLETE']);
    expect(selectedLabel()).toBe('race.registration.status.obsolete');
  });

  it('should close the dropdown when clicking outside of the select box', () => {
    render('NEW');
    openDropdown();

    document.body.click();
    fixture.detectChanges();

    expect(options()).toEqual([]);
  });
});
