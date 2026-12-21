import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { RaceRegistration } from '../../../../../../../models/race-registrations/race-registrations.model';
import { RegistrationDetailsComponent } from './registration-details.component';

describe('RegistrationDetailsComponent', () => {
  const registration: RaceRegistration = {
    id: 'registration-1',
    teamName: 'Drachenboot Jena',
    teamLeader: 'Max Mustermann',
    contact: 'max@example.com',
    allowContact: true,
    status: 'APPROVED',
  };

  let fixture: ComponentFixture<RegistrationDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [RegistrationDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistrationDetailsComponent);
  });

  function render(value: RaceRegistration, memberListStatus: string): Array<[string, string]> {
    fixture.componentRef.setInput('registration', value);
    fixture.componentRef.setInput('memberListStatus', memberListStatus);
    fixture.detectChanges();
    return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('li.list-element')).map(item => [
      item.querySelector('strong')?.textContent?.trim() ?? '',
      item.querySelector('.value')?.textContent ?? '',
    ]);
  }

  it('should show all details of the registration with translated values', () => {
    expect(render(registration, 'race.registration.status.complete')).toEqual([
      ['race.registration.table.header.name:', 'Drachenboot Jena'],
      ['race.registration.table.header.manager:', 'Max Mustermann'],
      ['race.registration.table.header.contact:', 'max@example.com'],
      ['race.registration.form.accept-contact.label:', 'general.yes'],
      ['race.registration.table.header.status:', 'race.registration.status.approved'],
      ['race.registration.table.header.members.status:', 'race.registration.status.complete'],
    ]);
  });

  it('should show empty values for missing details', () => {
    const details = render({ ...registration, teamLeader: '', contact: '', allowContact: undefined }, '');

    expect(details.map(([, value]) => value)).toEqual([
      'Drachenboot Jena',
      '',
      '',
      '',
      'race.registration.status.approved',
      '',
    ]);
  });

  it('should show a denied contact permission as translated no', () => {
    const details = render({ ...registration, allowContact: false }, 'race.registration.status.incomplete');

    expect(details[3]).toEqual(['race.registration.form.accept-contact.label:', 'general.no']);
  });

  it('should translate every registration status', () => {
    expect(render({ ...registration, status: 'NEW' }, '')[4][1]).toBe('race.registration.status.new');
    expect(render({ ...registration, status: 'OBSOLETE' }, '')[4][1]).toBe('race.registration.status.obsolete');
  });
});
