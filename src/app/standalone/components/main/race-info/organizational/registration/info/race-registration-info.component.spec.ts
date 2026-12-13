import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { RaceRegistrationCompleteness } from '../../../../../../../utils/race-registration.completeness.checker';
import { RaceRegistrationInfoComponent } from './race-registration-info.component';

describe('RaceRegistrationInfoComponent', () => {
  let fixture: ComponentFixture<RaceRegistrationInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [RaceRegistrationInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RaceRegistrationInfoComponent);
  });

  function status(registrationStatus: number, memberListStatus: number): RaceRegistrationCompleteness {
    return {
      registrationStatus,
      memberListStatus,
      localizedRegistrationStatus: 'race.registration.status.approved',
      localizedMemberListStatus: 'race.registration.status.complete',
    };
  }

  function render(completenessStatus?: RaceRegistrationCompleteness): HTMLElement {
    if (completenessStatus) {
      fixture.componentRef.setInput('completenessStatus', completenessStatus);
    }
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function icons(element: HTMLElement): { registration: string[]; team: string[] } {
    const [registration, team] = Array.from(element.querySelectorAll('.row .color-corporate i'));
    return { registration: Array.from(registration.classList), team: Array.from(team.classList) };
  }

  function infoText(element: HTMLElement): string {
    // the info text is rendered directly into the container after the status row
    const container = element.querySelector('.registration-status-info-text') as HTMLElement;
    return Array.from(container.childNodes)
      .filter(node => node.nodeType === Node.TEXT_NODE)
      .map(node => node.textContent?.trim())
      .join('');
  }

  it('should show the translated status header', () => {
    expect(render().querySelector('.subheader-text')?.textContent).toBe('race.registration.status.label');
  });

  it('should show the labels of both status entries', () => {
    const labels = Array.from(render().querySelectorAll('.row b')).map(label => label.textContent);

    expect(labels).toEqual(['race.registration.label:', 'race.registration.table.header.members.status:']);
  });

  it('should show unknown states without completeness status', () => {
    const element = render();

    expect(icons(element).registration).toContain('bi-question-circle-fill');
    expect(icons(element).team).toContain('bi-question-circle-fill');
    expect(infoText(element)).toBe('race.registration.info.unknown');
  });

  it('should show the new registration info for a new registration', () => {
    const element = render(status(1, 1));

    expect(infoText(element)).toBe('race.registration.info.new');
    expect(icons(element).team).toContain('bi-dash-circle');
  });

  it('should show the warning icon for a new registration', () => {
    const registrationIcon = icons(render(status(1, 1))).registration;

    expect(registrationIcon).toContain('bi-exclamation-circle-fill');
    expect(registrationIcon).not.toContain('bi-check-circle-fill');
  });

  it('should show the incomplete info for an approved registration with incomplete member list', () => {
    const element = render(status(2, 1));

    expect(infoText(element)).toBe('race.registration.info.incomplete');
    expect(icons(element).registration).toContain('bi-check-circle-fill');
    expect(icons(element).team).toContain('bi-dash-circle');
  });

  it('should show the complete info for an approved registration with complete member list', () => {
    const element = render(status(2, 2));

    expect(infoText(element)).toBe('race.registration.info.complete');
    expect(icons(element).registration).toContain('bi-check-circle-fill');
    expect(icons(element).team).toContain('bi-check-circle-fill');
  });

  it('should only show the new registration info for a new registration with complete member list', () => {
    const element = render(status(1, 2));

    expect(infoText(element)).toBe('race.registration.info.new');
    expect(icons(element).team).toContain('bi-check-circle-fill');
  });

  it('should update the icons when the status changes', () => {
    const element = render(status(2, 1));

    fixture.componentRef.setInput('completenessStatus', status(2, 2));
    fixture.detectChanges();

    expect(icons(element).team).toContain('bi-check-circle-fill');
    expect(infoText(element)).toBe('race.registration.info.complete');
  });
});
