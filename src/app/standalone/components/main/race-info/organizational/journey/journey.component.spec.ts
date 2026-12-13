import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { ConfigurationsFacade } from '../../../../../../core/facades/configurations.facade';
import { JourneyComponent } from './journey.component';

describe('JourneyComponent', () => {
  let fixture: ComponentFixture<JourneyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JourneyComponent],
      providers: [
        provideTranslateService(),
        { provide: ConfigurationsFacade, useValue: { baseURL$: of('http://api') } },
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'journey.map.trailer.description': 'Anfahrt mit <b>Anhänger</b>',
      'journey.map.parking.description': 'Parken am <i>Kloster</i>',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(JourneyComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  it('should show the site plan from the local assets', () => {
    expect(element().querySelector('app-image img')?.getAttribute('src')).toBe('assets/img/content/lageplan.jpg');
  });

  it('should show the address of the venue', () => {
    const address = element().querySelector('address')?.textContent;

    expect(address).toContain('SEZ Kloster');
    expect(address).toContain('07929 Saalburg-Ebersdorf');
  });

  it('should open the venue in Google Maps in a new tab', () => {
    const link = element().querySelector<HTMLAnchorElement>('address + p a');

    expect(link?.href).toContain('https://www.google.com/maps/place/SEZ+Kloster');
    expect(link?.target).toBe('_blank');
    expect(link?.rel).toBe('noopener noreferrer');
    expect(link?.textContent?.trim()).toBe('journey.map.location.link');
  });

  it('should show the subtitles of all journey slots', () => {
    const subtitles = Array.from(element().querySelectorAll('.journey-slot h3')).map(h3 => h3.textContent?.trim());

    expect(subtitles).toEqual([
      'journey.map.location.subtitle',
      'journey.map.trailer.subtitle',
      'journey.map.parking.subtitle',
    ]);
  });

  it('should render the trailer and parking descriptions as html', () => {
    const slots = element().querySelectorAll('.journey-slot');

    expect(slots[1].querySelector('p b')?.textContent).toBe('Anhänger');
    expect(slots[2].querySelector('p i')?.textContent).toBe('Kloster');
  });
});
