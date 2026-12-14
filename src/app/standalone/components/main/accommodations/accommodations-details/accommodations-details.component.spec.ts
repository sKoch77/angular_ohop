import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { ConfigurationsFacade } from '../../../../../core/facades/configurations.facade';
import { Accommodations } from '../../../../../models/accommodations/accommodations.model';
import { AccommodationsDetailsComponent } from './accommodations-details.component';

describe('AccommodationsDetailsComponent', () => {
  const accommodation: Accommodations = {
    id: 'a1',
    name: 'Hotel am See',
    phone: '036647 12345',
    homepage: 'https://hotel-am-see.de',
    distanceToLocation: 2.5,
    guestsNumber: 40,
    description_en: 'Nice hotel at the lake',
    description_de: 'Schönes Hotel am See',
    image_url: 'hotel.jpg',
    address: {
      addressLine: 'Seestraße 1',
      postalCode: '07907',
      city: 'Schleiz',
      firstName: 'Anna',
      lastName: 'Muster',
    },
  };

  let fixture: ComponentFixture<AccommodationsDetailsComponent>;
  let translateService: TranslateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccommodationsDetailsComponent],
      providers: [provideTranslateService(), { provide: ConfigurationsFacade, useValue: { baseURL$: of('') } }],
    }).compileComponents();

    translateService = TestBed.inject(TranslateService);
    fixture = TestBed.createComponent(AccommodationsDetailsComponent);
  });

  function render(language?: string): HTMLElement {
    if (language) {
      translateService.use(language);
    }
    fixture.componentRef.setInput('accommodation', accommodation);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function listValues(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('ul li span')).map(span => span.textContent?.trim() ?? '');
  }

  it('should show the german description by default', () => {
    expect(render().querySelector('.card-body > p')?.textContent?.trim()).toBe('Schönes Hotel am See');
  });

  it('should show the german description for the german language', () => {
    expect(render('de_DE').querySelector('.card-body > p')?.textContent?.trim()).toBe('Schönes Hotel am See');
  });

  it('should show the english description for the english language', () => {
    expect(render('en_US').querySelector('.card-body > p')?.textContent?.trim()).toBe('Nice hotel at the lake');
  });

  it('should show the number of guests, the formatted distance and the phone number', () => {
    expect(listValues(render())).toEqual(['40', '2.50', '036647 12345']);
  });

  it('should label the details', () => {
    const labels = Array.from(render().querySelectorAll('ul li strong')).map(label => label.textContent?.trim());

    expect(labels).toEqual([
      'accommodations.create.guests-number.label:',
      'accommodations.create.distance.label:',
      'accommodations.card.phone.label:',
    ]);
  });

  it('should link the homepage in a new tab', () => {
    const link = render().querySelector<HTMLAnchorElement>('ul li a');

    expect(link?.getAttribute('href')).toBe('https://hotel-am-see.de');
    expect(link?.target).toBe('_blank');
    expect(link?.textContent?.trim()).toBe('accommodations.card.homepage.link');
  });

  it('should show the address of the contact person', () => {
    const address = render().querySelector('address')?.textContent?.replace(/\s+/g, ' ').trim();

    expect(address).toBe('accommodations.card.address.label: Anna Muster Seestraße 1 07907 Schleiz');
  });

  it('should show the image from the accommodations asset folder', () => {
    const image = render().querySelector('app-image img');

    expect(image?.getAttribute('src')).toBe('assets/img/accommodations/hotel.jpg');
    expect(image?.classList).toContain('rounded-start');
  });
});
