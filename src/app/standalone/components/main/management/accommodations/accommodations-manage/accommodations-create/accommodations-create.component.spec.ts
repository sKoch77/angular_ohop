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
import { AccommodationsCreateComponent } from './accommodations-create.component';

describe('AccommodationsCreateComponent', () => {
  let fixture: ComponentFixture<AccommodationsCreateComponent>;
  let accommodationsFacade: jasmine.SpyObj<AccommodationsFacade>;
  let accountFacade: jasmine.SpyObj<AccountFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    accommodationsFacade = jasmine.createSpyObj<AccommodationsFacade>('AccommodationsFacade', ['createAccommodation']);
    accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getAccommodationsPictures']);
    accountFacade.getAccommodationsPictures.and.returnValue(of(['hotel.jpg', 'pension.jpg']));

    await TestBed.configureTestingModule({
      imports: [AccommodationsCreateComponent],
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
    fixture = TestBed.createComponent(AccommodationsCreateComponent);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function field<T extends HTMLElement>(type: 'input' | 'textarea' | 'select', key: string): T {
    return element().querySelector(`${type}[id*="_${type}_${key}_"]`) as T;
  }

  function enter(type: 'input' | 'textarea', key: string, value: string): void {
    const control = field<HTMLInputElement | HTMLTextAreaElement>(type, key);
    control.value = value;
    control.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function fillRequiredFields(): void {
    enter('input', 'name', 'Hotel am See');
    enter('textarea', 'description_de', 'Direkt am Wasser');
    enter('textarea', 'description_en', 'Right at the water');
    enter('input', 'distanceToLocation', '2');
    enter('input', 'guestsNumber', '40');
    enter('input', 'homepage', 'https://hotel.example');
    enter('input', 'addressLine', 'Seestraße 1');
    enter('input', 'postalCode', '12345');
    enter('input', 'city', 'Seestadt');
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

  function terminatedCount(): () => number {
    let count = 0;
    fixture.componentInstance.terminated.subscribe(() => count++);
    return () => count;
  }

  it('should offer the accommodation pictures as image options', () => {
    const options = Array.from(field<HTMLSelectElement>('select', 'image_url').options).map(option =>
      option.textContent?.trim()
    );

    expect(options).toContain('hotel.jpg');
    expect(options).toContain('pension.jpg');
  });

  it('should show an error dialog without creating anything for an incomplete form', () => {
    clickButton(element(), 'general.create');

    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe('general.form.invalid.title');
    expect(modal()?.querySelectorAll('li.text-danger').length).toBe(7);
    expect(Array.from(modal()?.querySelectorAll('.modal-footer button') ?? []).map(b => b.textContent?.trim())).toEqual(
      ['general.cancel']
    );
    expect(accommodationsFacade.createAccommodation).not.toHaveBeenCalled();
  });

  it('should mark the invalid fields after trying to create an incomplete accommodation', () => {
    clickButton(element(), 'general.create');
    fixture.detectChanges();

    expect(field('input', 'name').classList).toContain('is-invalid');
    expect(field('input', 'city').classList).toContain('is-invalid');
  });

  it('should create the accommodation and terminate after confirming', () => {
    const terminated = terminatedCount();
    fillRequiredFields();
    enter('input', 'firstName', 'Max');

    clickButton(element(), 'general.create');
    expect(modal()?.querySelector('.modal-title')?.textContent?.trim()).toBe(
      'accommodations.management.create.confirmation.title.success'
    );
    clickButton(modal() as HTMLElement, 'general.create');

    const expected: Accommodations = {
      id: '',
      name: 'Hotel am See',
      description_de: 'Direkt am Wasser',
      description_en: 'Right at the water',
      image_url: '',
      phone: '',
      guestsNumber: 40,
      distanceToLocation: 2,
      homepage: 'https://hotel.example',
      address: { addressLine: 'Seestraße 1', firstName: 'Max', lastName: '', postalCode: '12345', city: 'Seestadt' },
    };
    expect(accommodationsFacade.createAccommodation).toHaveBeenCalledOnceWith(expected);
    expect(terminated()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should neither create nor terminate when canceling the confirmation', () => {
    const terminated = terminatedCount();
    fillRequiredFields();

    clickButton(element(), 'general.create');
    clickButton(modal() as HTMLElement, 'general.cancel');

    expect(accommodationsFacade.createAccommodation).not.toHaveBeenCalled();
    expect(terminated()).toBe(0);
    expect(modal()).toBeNull();
  });

  it('should terminate without creating when canceling the form', () => {
    const terminated = terminatedCount();

    clickButton(element(), 'general.cancel');

    expect(terminated()).toBe(1);
    expect(accommodationsFacade.createAccommodation).not.toHaveBeenCalled();
  });
});
