import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AccommodationsFacade } from '../../../../core/facades/accommodations.facade';
import { ConfigurationsFacade } from '../../../../core/facades/configurations.facade';
import { Accommodations } from '../../../../models/accommodations/accommodations.model';
import { AccommodationsComponent } from './accommodations.component';

describe('AccommodationsComponent', () => {
  function accommodation(id: string, name: string, distanceToLocation: number): Accommodations {
    return {
      id,
      name,
      phone: '036647 12345',
      homepage: `https://${id}.de`,
      distanceToLocation,
      guestsNumber: 20,
      description_en: `${name} description`,
      description_de: `${name} Beschreibung`,
      image_url: `${id}.jpg`,
      address: {
        addressLine: 'Seestraße 1',
        postalCode: '07907',
        city: 'Schleiz',
        firstName: 'Anna',
        lastName: 'Muster',
      },
    };
  }

  let fixture: ComponentFixture<AccommodationsComponent>;
  let accommodationsFacade: jasmine.SpyObj<AccommodationsFacade>;
  let accommodations$: BehaviorSubject<Accommodations[]>;

  beforeEach(async () => {
    accommodations$ = new BehaviorSubject<Accommodations[]>([]);
    accommodationsFacade = jasmine.createSpyObj<AccommodationsFacade>('AccommodationsFacade', ['loadAccommodations'], {
      accommodations$: accommodations$.asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [AccommodationsComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: AccommodationsFacade, useValue: accommodationsFacade },
        { provide: ConfigurationsFacade, useValue: { baseURL$: of('') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AccommodationsComponent);
  });

  function render(list: Accommodations[]): HTMLElement {
    accommodations$.next(list);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function sectionTitles(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('section app-page-section .subheader-text')).map(
      title => title.textContent ?? ''
    );
  }

  it('should load the accommodations', () => {
    expect(accommodationsFacade.loadAccommodations).toHaveBeenCalledTimes(1);
  });

  it('should show the page header for the accommodations', () => {
    expect(render([]).querySelector('app-page-header h1')?.textContent).toBe('accommodations.title');
  });

  it('should show one section with details per accommodation sorted by distance', () => {
    const element = render([
      accommodation('far', 'Pension Fern', 12),
      accommodation('near', 'Hotel Nah', 0.5),
      accommodation('middle', 'Camping Mitte', 3),
    ]);

    expect(sectionTitles(element)).toEqual(['Hotel Nah', 'Camping Mitte', 'Pension Fern']);
    expect(element.querySelectorAll('section app-accommodations-details').length).toBe(3);
    expect(element.querySelector('section app-accommodations-details .card-body > p')?.textContent?.trim()).toBe(
      'Hotel Nah Beschreibung'
    );
  });

  it('should update the sections when the accommodations change', () => {
    const element = render([accommodation('near', 'Hotel Nah', 0.5)]);

    render([accommodation('near', 'Hotel Nah', 0.5), accommodation('far', 'Pension Fern', 12)]);

    expect(sectionTitles(element)).toEqual(['Hotel Nah', 'Pension Fern']);
  });

  it('should not reorder the accommodations of the store', () => {
    const list = [accommodation('far', 'Pension Fern', 12), accommodation('near', 'Hotel Nah', 0.5)];

    const element = render(list);

    expect(list.map(item => item.id)).toEqual(['far', 'near']);
    expect(sectionTitles(element)).toEqual(['Hotel Nah', 'Pension Fern']);
  });

  it('should not show any section without accommodations', () => {
    expect(render([]).querySelector('section')).toBeNull();
  });
});
