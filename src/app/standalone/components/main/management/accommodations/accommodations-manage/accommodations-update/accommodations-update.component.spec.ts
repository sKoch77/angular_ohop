import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { AccommodationsFacade } from '../../../../../../../core/facades/accommodations.facade';
import { AccountFacade } from '../../../../../../../core/facades/account.facade';
import { Accommodations } from '../../../../../../../models/accommodations/accommodations.model';
import { AccommodationsUpdateComponent } from './accommodations-update.component';

describe('AccommodationsUpdateComponent', () => {
  const accommodation: Accommodations = {
    id: 'acc-1',
    name: 'Hotel am See',
    phone: '0123',
    homepage: 'https://hotel.example',
    distanceToLocation: 2,
    guestsNumber: 40,
    description_en: 'Right at the water',
    description_de: 'Direkt am Wasser',
    image_url: 'old-hotel.jpg',
    address: {
      addressLine: 'Seestraße 1',
      postalCode: '12345',
      city: 'Seestadt',
      firstName: 'Max',
      lastName: 'Muster',
    },
  };

  let fixture: ComponentFixture<AccommodationsUpdateComponent>;
  let accommodationsFacade: jasmine.SpyObj<AccommodationsFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    accommodationsFacade = jasmine.createSpyObj<AccommodationsFacade>('AccommodationsFacade', ['updateAccommodation']);
    const accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getAccommodationsPictures']);
    accountFacade.getAccommodationsPictures.and.returnValue(of(['hotel.jpg', 'pension.jpg']));

    await TestBed.configureTestingModule({
      imports: [AccommodationsUpdateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: AccommodationsFacade, useValue: accommodationsFacade },
        { provide: AccountFacade, useValue: accountFacade },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(AccommodationsUpdateComponent);
    fixture.componentRef.setInput('accommodation', accommodation);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function field<T extends HTMLElement>(type: 'input' | 'textarea' | 'select', key: string): T {
    return element().querySelector(`${type}[id*="_${type}_${key}_"]`) as T;
  }

  function enter(key: string, value: string): void {
    const control = field<HTMLInputElement>('input', key);
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function clickButton(container: ParentNode, text: string): void {
    const button = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      candidate => candidate.textContent?.trim() === text
    );
    button?.click();
    TestBed.inject(ApplicationRef).tick();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function closeSlotCount(): () => number {
    let count = 0;
    fixture.componentInstance.closeSlot.subscribe(() => count++);
    return () => count;
  }

  it('should show the update title as section title', () => {
    expect(element().querySelector('app-page-section-title')?.textContent?.trim()).toBe(
      'accommodations.management.update.title'
    );
  });

  it('should prefill the form with the accommodation', () => {
    expect(field<HTMLInputElement>('input', 'name').value).toBe('Hotel am See');
    expect(field<HTMLTextAreaElement>('textarea', 'description_de').value).toBe('Direkt am Wasser');
    expect(field<HTMLInputElement>('input', 'guestsNumber').value).toBe('40');
    expect(field<HTMLInputElement>('input', 'city').value).toBe('Seestadt');
    expect(field<HTMLInputElement>('input', 'lastName').value).toBe('Muster');
  });

  it('should offer the current image in addition to the available pictures', async () => {
    await fixture.whenStable();
    fixture.detectChanges();
    const select = field<HTMLSelectElement>('select', 'image_url');
    const options = Array.from(select.options).map(option => option.textContent?.trim());

    expect(options).toEqual(jasmine.arrayContaining(['old-hotel.jpg', 'hotel.jpg', 'pension.jpg']));
    expect(select.selectedOptions[0]?.textContent?.trim()).toBe('old-hotel.jpg');
  });

  it('should update the accommodation with the changed values after confirming', () => {
    const closed = closeSlotCount();
    enter('name', 'Hotel am Fluss');

    clickButton(element(), 'general.update');
    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe(
      'accommodations.management.update.confirmation.title.success'
    );
    expect(modal()?.querySelector('app-accommodations-confirmation-dialog p')?.textContent).toBe(
      'accommodations.management.update.modal.description'
    );
    clickButton(modal() as HTMLElement, 'general.update');

    expect(accommodationsFacade.updateAccommodation).toHaveBeenCalledOnceWith({
      ...accommodation,
      name: 'Hotel am Fluss',
    });
    expect(closed()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should show an error dialog without updating for an invalid form', () => {
    enter('name', '');

    clickButton(element(), 'general.update');

    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.form.invalid.title');
    expect(modal()?.querySelectorAll('li.text-danger').length).toBe(1);
    expect(accommodationsFacade.updateAccommodation).not.toHaveBeenCalled();
  });

  it('should keep the slot open when canceling the confirmation', () => {
    const closed = closeSlotCount();

    clickButton(element(), 'general.update');
    clickButton(modal() as HTMLElement, 'general.cancel');

    expect(accommodationsFacade.updateAccommodation).not.toHaveBeenCalled();
    expect(closed()).toBe(0);
    expect(modal()).toBeNull();
  });

  it('should close the slot without updating when canceling the form', () => {
    const closed = closeSlotCount();

    clickButton(element(), 'general.cancel');

    expect(closed()).toBe(1);
    expect(accommodationsFacade.updateAccommodation).not.toHaveBeenCalled();
  });
});
