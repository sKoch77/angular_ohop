import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { AccommodationsFacade } from '../../../../../core/facades/accommodations.facade';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { Accommodations } from '../../../../../models/accommodations/accommodations.model';
import { AccommodationsManagementComponent } from './accommodations-management.component';

describe('AccommodationsManagementComponent', () => {
  const accommodation: Accommodations = {
    id: 'acc-1',
    name: 'Hotel am See',
    phone: '',
    homepage: 'https://hotel.example',
    distanceToLocation: 2,
    guestsNumber: 40,
    description_en: '',
    description_de: '',
    image_url: '',
    address: { addressLine: 'Seestraße 1', postalCode: '12345', city: 'Seestadt', firstName: '', lastName: '' },
  };

  let fixture: ComponentFixture<AccommodationsManagementComponent>;
  let accommodationsFacade: jasmine.SpyObj<AccommodationsFacade>;

  beforeEach(async () => {
    accommodationsFacade = jasmine.createSpyObj<AccommodationsFacade>(
      'AccommodationsFacade',
      ['loadAccommodations', 'createAccommodation', 'deleteAccommodation', 'updateAccommodation'],
      { accommodations$: of([accommodation]) }
    );
    const accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getAccommodationsPictures']);
    accountFacade.getAccommodationsPictures.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [AccommodationsManagementComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: AccommodationsFacade, useValue: accommodationsFacade },
        { provide: AccountFacade, useValue: accountFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AccommodationsManagementComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function createToggle(): HTMLButtonElement {
    return element().querySelector('app-page-header button') as HTMLButtonElement;
  }

  function createSlot(): HTMLElement | null {
    return element().querySelector('app-accommodations-create');
  }

  it('should load the accommodations', () => {
    expect(accommodationsFacade.loadAccommodations).toHaveBeenCalledTimes(1);
  });

  it('should show the page header with the create button', () => {
    expect(element().querySelector('app-page-header h1')?.textContent).toBe('accommodations.management.heading');
    expect(createToggle().textContent?.trim()).toBe('accommodations.management.create.button');
  });

  it('should list the accommodations of the facade', () => {
    const firstCell = element().querySelector('app-accommodations-list tbody td');

    expect(firstCell?.textContent?.trim()).toBe('Hotel am See');
  });

  it('should hide the create form initially', () => {
    expect(createSlot()).toBeNull();
  });

  it('should toggle the create form with the create button', () => {
    createToggle().click();
    fixture.detectChanges();
    expect(createSlot()).not.toBeNull();

    createToggle().click();
    fixture.detectChanges();
    expect(createSlot()).toBeNull();
  });

  it('should hide the create form when it is canceled', () => {
    createToggle().click();
    fixture.detectChanges();

    const cancel = Array.from(createSlot()?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
      button => button.textContent?.trim() === 'general.cancel'
    );
    cancel?.click();
    fixture.detectChanges();

    expect(createSlot()).toBeNull();
  });
});
