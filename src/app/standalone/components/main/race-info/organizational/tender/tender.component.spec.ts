import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { TenderComponent } from './tender.component';

describe('TenderComponent', () => {
  const topics = [
    'organizer',
    'organizer-team',
    'course',
    'rules',
    'time',
    'participants',
    'racing-class',
    'boat-material',
    'entry-fee',
    'honor',
  ];

  let fixture: ComponentFixture<TenderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [TenderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TenderComponent);
  });

  function rows(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.tender-content-row'));
  }

  it('should show the heading', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h2')?.textContent).toBe('race.tender.title');
  });

  it('should show every tender topic with label and description', () => {
    fixture.detectChanges();

    expect(rows().map(row => row.querySelector('.left-column')?.textContent)).toEqual(
      topics.map(topic => `race.tender.${topic}.label`)
    );
    expect(rows().map(row => row.querySelector('.right-column')?.textContent)).toEqual(
      topics.map(topic => `race.tender.${topic}.description`)
    );
  });

  it('should render the descriptions as html', () => {
    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'race.tender.entry-fee.description': '<b>50 €</b> pro Team' });
    translateService.use('de_DE');

    fixture.detectChanges();

    expect(rows()[8].querySelector('.right-column b')?.textContent).toBe('50 €');
  });
});
