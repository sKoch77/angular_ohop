import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AccommodationsFacade } from '../../../../../../../core/facades/accommodations.facade';
import { AccountFacade } from '../../../../../../../core/facades/account.facade';
import { Accommodations } from '../../../../../../../models/accommodations/accommodations.model';
import { AccommodationsListComponent } from './accommodations-list.component';

describe('AccommodationsListComponent', () => {
  function accommodation(id: string, name: string, city: string): Accommodations {
    return {
      id,
      name,
      phone: '',
      homepage: `https://${id}.example`,
      distanceToLocation: 1,
      guestsNumber: 10,
      description_en: '',
      description_de: '',
      image_url: '',
      address: { addressLine: 'Hauptstraße 1', postalCode: '12345', city, firstName: '', lastName: '' },
    };
  }

  const seeblick = accommodation('acc-1', 'Seeblick', 'Berlin');
  const bergruh = accommodation('acc-2', 'Bergruh', 'Augsburg');
  const waldhaus = accommodation('acc-3', 'Waldhaus', 'Celle');

  let fixture: ComponentFixture<AccommodationsListComponent>;
  let accommodationsFacade: jasmine.SpyObj<AccommodationsFacade>;
  let accommodations$: BehaviorSubject<Accommodations[]>;
  let modalService: NgbModal;

  beforeEach(async () => {
    accommodations$ = new BehaviorSubject<Accommodations[]>([seeblick, bergruh, waldhaus]);
    accommodationsFacade = jasmine.createSpyObj<AccommodationsFacade>('AccommodationsFacade', [
      'deleteAccommodation',
      'updateAccommodation',
    ]);
    const accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getAccommodationsPictures']);
    accountFacade.getAccommodationsPictures.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [AccommodationsListComponent],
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
    fixture = TestBed.createComponent(AccommodationsListComponent);
    fixture.componentRef.setInput('accommodations$', accommodations$);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function rows(): string[][] {
    return Array.from(element().querySelectorAll('tbody tr')).map(row =>
      Array.from(row.querySelectorAll('td'))
        .slice(0, 2)
        .map(cell => cell.textContent?.trim() ?? '')
    );
  }

  function names(): string[] {
    return rows().map(row => row[0]);
  }

  function search(term: string): void {
    const input = element().querySelector('#table-filtering-search') as HTMLInputElement;
    input.value = term;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function header(index: number): HTMLElement {
    return element().querySelectorAll<HTMLElement>('thead th')[index];
  }

  function clickHeader(index: number): void {
    header(index).click();
    fixture.detectChanges();
  }

  function rowButton(rowIndex: number, title: string): HTMLButtonElement {
    const row = element().querySelectorAll('tbody tr')[rowIndex];
    return row.querySelector(`button[title="${title}"]`) as HTMLButtonElement;
  }

  function clickRowButton(rowIndex: number, title: string): void {
    rowButton(rowIndex, title).click();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function clickModalButton(text: string): void {
    const button = Array.from(modal()?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
      candidate => candidate.textContent?.trim() === text
    );
    button?.click();
    TestBed.inject(ApplicationRef).tick();
  }

  describe('table', () => {
    it('should show name and city of every accommodation', () => {
      expect(rows()).toEqual([
        ['Seeblick', 'Berlin'],
        ['Bergruh', 'Augsburg'],
        ['Waldhaus', 'Celle'],
      ]);
    });

    it('should show a hint when there are no accommodations', () => {
      accommodations$.next([]);
      fixture.detectChanges();

      expect(rows()).toEqual([['accommodations.management.search.filter.not-found']]);
    });

    it('should span the hint across all columns', () => {
      accommodations$.next([]);
      fixture.detectChanges();

      const hint = element().querySelector('tbody td') as HTMLTableCellElement;
      expect(hint.colSpan).toBe(element().querySelectorAll('thead th').length);
    });

    it('should show accommodations arriving later', () => {
      accommodations$.next([waldhaus]);
      fixture.detectChanges();

      expect(names()).toEqual(['Waldhaus']);
    });
  });

  describe('filter', () => {
    it('should filter by name case-insensitively', () => {
      search('BERG');

      expect(names()).toEqual(['Bergruh']);
    });

    it('should filter by city', () => {
      search('celle');

      expect(names()).toEqual(['Waldhaus']);
    });

    it('should highlight the search term', () => {
      search('see');

      expect(element().querySelector('tbody .ngb-highlight')?.textContent).toBe('See');
    });

    it('should show a hint when nothing matches', () => {
      search('Hamburg');

      expect(rows()).toEqual([['accommodations.management.search.filter.not-found']]);
    });
  });

  describe('sorting', () => {
    it('should sort by name ascending, descending and back to the original order', () => {
      clickHeader(0);
      expect(names()).toEqual(['Bergruh', 'Seeblick', 'Waldhaus']);

      clickHeader(0);
      expect(names()).toEqual(['Waldhaus', 'Seeblick', 'Bergruh']);

      clickHeader(0);
      expect(names()).toEqual(['Seeblick', 'Bergruh', 'Waldhaus']);
    });

    it('should sort by city', () => {
      clickHeader(1);

      expect(names()).toEqual(['Bergruh', 'Seeblick', 'Waldhaus']);
    });

    it('should show the sort direction icon only on the sorted column', () => {
      clickHeader(1);
      clickHeader(1);

      expect(header(0).querySelector('i')?.classList).toContain('bi-arrow-down-up');
      expect(header(1).querySelector('i')?.classList).toContain('bi-arrow-down');
    });
  });

  describe('pagination', () => {
    const manyAccommodations = Array.from({ length: 12 }, (_, index) =>
      accommodation(`acc-${index}`, `Unterkunft ${String(index + 1).padStart(2, '0')}`, 'Berlin')
    );

    beforeEach(() => {
      accommodations$.next(manyAccommodations);
      fixture.detectChanges();
    });

    it('should show ten accommodations per page', () => {
      expect(names().length).toBe(10);
      expect(names()[0]).toBe('Unterkunft 01');
    });

    it('should show the remaining accommodations on the next page', async () => {
      const nextPage = Array.from(element().querySelectorAll<HTMLElement>('ngb-pagination .page-link')).find(
        link => link.textContent?.trim() === '2'
      );

      nextPage?.click();
      // ngb-pagination emits pageChange asynchronously
      await fixture.whenStable();
      fixture.detectChanges();

      expect(names()).toEqual(['Unterkunft 11', 'Unterkunft 12']);
    });

    it('should show more accommodations per page after changing the page size', () => {
      const select = element().querySelector('select.select-page-size') as HTMLSelectElement;
      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(names().length).toBe(12);
    });
  });

  describe('deletion', () => {
    beforeEach(() => {
      const translateService = TestBed.inject(TranslateService);
      translateService.setTranslation('de_DE', {
        'accommodations.management.delete.modal.description': 'Unterkunft {{name}} löschen?',
      });
      translateService.use('de_DE');
    });

    it('should ask for confirmation with the name of the accommodation', () => {
      clickRowButton(1, 'accommodations.management.delete.button.tooltip');

      expect(modal()?.querySelector('.modal-body p')?.textContent).toBe('Unterkunft Bergruh löschen?');
    });

    it('should delete the accommodation after confirming', () => {
      clickRowButton(1, 'accommodations.management.delete.button.tooltip');

      clickModalButton('general.yes');

      expect(accommodationsFacade.deleteAccommodation).toHaveBeenCalledOnceWith('acc-2');
      expect(modal()).toBeNull();
    });

    it('should not delete the accommodation when declining', () => {
      clickRowButton(1, 'accommodations.management.delete.button.tooltip');

      clickModalButton('general.no');

      expect(accommodationsFacade.deleteAccommodation).not.toHaveBeenCalled();
      expect(modal()).toBeNull();
    });
  });

  describe('update', () => {
    function updateSlot(): HTMLElement | null {
      return element().querySelector('app-update-accommodations');
    }

    it('should open the update form for the selected accommodation', () => {
      clickRowButton(2, 'accommodations.management.edit.button.tooltip');

      const nameInput = updateSlot()?.querySelector<HTMLInputElement>('input[id*="_input_name_"]');
      expect(nameInput?.value).toBe('Waldhaus');
    });

    it('should close the update form when clicking edit again', () => {
      clickRowButton(2, 'accommodations.management.edit.button.tooltip');
      clickRowButton(2, 'accommodations.management.edit.button.tooltip');

      expect(updateSlot()).toBeNull();
    });

    it('should close the update form when it is canceled', () => {
      clickRowButton(0, 'accommodations.management.edit.button.tooltip');

      const cancel = Array.from(updateSlot()?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
        button => button.textContent?.trim() === 'general.cancel'
      );
      cancel?.click();
      fixture.detectChanges();

      expect(updateSlot()).toBeNull();
    });
  });
});
