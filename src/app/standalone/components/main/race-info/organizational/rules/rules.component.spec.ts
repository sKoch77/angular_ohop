import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { RulesComponent } from './rules.component';

describe('RulesComponent', () => {
  let fixture: ComponentFixture<RulesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [RulesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RulesComponent);
  });

  function rules(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.rules-container .row'));
  }

  it('should show the heading', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h2')?.textContent).toBe('race.rules.label');
  });

  it('should list all rules in order with consecutive numbers', () => {
    fixture.detectChanges();

    expect(rules().map(rule => rule.querySelector('.rules-text')?.textContent?.trim())).toEqual([
      'race.rules.team-lead.description',
      'race.rules.registration-list.description',
      'race.rules.starting-time.description',
      'race.rules.instruction-organization.description',
      'race.rules.swimming-ability.description',
      'race.rules.voluntariness.description',
      'race.rules.weather.description',
      'race.rules.dsgvo.description',
      'race.rules.regatta-course.description',
    ]);
    rules().forEach((rule, index) => expect(rule.querySelector('i')?.classList).toContain(`bi-${index + 1}-square`));
  });

  it('should render the rule texts as html', () => {
    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'race.rules.weather.description': 'Bei <b>Gewitter</b> kein Start' });
    translateService.use('de_DE');

    fixture.detectChanges();

    expect(rules()[6].querySelector('.rules-text b')?.textContent).toBe('Gewitter');
  });
});
