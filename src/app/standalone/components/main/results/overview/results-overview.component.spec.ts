import { importProvidersFrom, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { ResultFacade } from '../../../../../core/facades/result.facade';
import { Race } from '../../../../../models/races/races.model';
import { Result } from '../../../../../models/results/results.model';
import { User } from '../../../../../models/users/users.model';
import { ResultsOverviewComponent } from './results-overview.component';

describe('ResultsOverviewComponent', () => {
  const race2024: Race = { id: 'race-2024', year: 2024, status: 'FINISHED', distance: 12.5 };
  const race2025: Race = { id: 'race-2025', year: 2025, status: 'FINISHED', distance: 13.1 };
  const resultsByRace: Record<string, Result[]> = {
    'race-2025': [
      { teamId: 't1', teamName: 'Paddel Power', time: '13,100 km', raceId: 'race-2025' },
      { teamId: 't2', teamName: 'Wasserratten', time: '12,900 km', raceId: 'race-2025' },
    ],
    'race-2024': [{ teamId: 't3', teamName: 'Saale Kanuten', time: '12,500 km', raceId: 'race-2024' }],
  };
  const pictures = [{ srcUrl: 'assets/img/2025/start.jpg', previewUrl: 'assets/img/2025/start_small.jpg' }];
  const admin: User = { username: 'admin', isAdmin: true, isMember: true };
  const member: User = { username: 'member', isAdmin: false, isMember: true };

  let fixture: ComponentFixture<ResultsOverviewComponent>;
  let racesFacade: jasmine.SpyObj<RacesFacade>;
  let resultFacade: jasmine.SpyObj<ResultFacade>;
  let accountFacade: jasmine.SpyObj<AccountFacade>;
  let modalService: jasmine.SpyObj<NgbModal>;
  let user$: BehaviorSubject<User | undefined>;
  let races$: BehaviorSubject<Race[]>;

  beforeEach(async () => {
    user$ = new BehaviorSubject<User | undefined>(undefined);
    races$ = new BehaviorSubject<Race[]>([]);
    racesFacade = jasmine.createSpyObj<RacesFacade>('RacesFacade', ['loadRaces'], { races$ });
    resultFacade = jasmine.createSpyObj<ResultFacade>('ResultFacade', ['loadResultsOfRace', 'results$']);
    resultFacade.results$.and.callFake((id: string) => of(resultsByRace[id]));
    accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getSelectedLanguage', 'getRacePictures']);
    accountFacade.getSelectedLanguage.and.returnValue(of({ id: 'de_DE', shortName: 'DE' }));
    accountFacade.getRacePictures.and.returnValue(of(pictures));
    modalService = jasmine.createSpyObj<NgbModal>('NgbModal', ['open']);

    await TestBed.configureTestingModule({
      imports: [ResultsOverviewComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        provideNoopAnimations(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: RacesFacade, useValue: racesFacade },
        { provide: ResultFacade, useValue: resultFacade },
        { provide: AccountFacade, useValue: accountFacade },
        { provide: AuthFacade, useValue: jasmine.createSpyObj<AuthFacade>('AuthFacade', [], { user$ }) },
        { provide: NgbModal, useValue: modalService },
      ],
    }).compileComponents();
  });

  function render(windowWidth = 1024): HTMLElement {
    spyOnProperty(window, 'innerWidth').and.returnValue(windowWidth);
    fixture = TestBed.createComponent(ResultsOverviewComponent);
    fixture.detectChanges();
    // Races arrive after the first rendering, like after the http request of loadRaces
    races$.next([race2024, race2025]);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function teamNames(): string[] {
    return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('app-results-overview-table .team-name')).map(
      element => element.textContent?.trim() ?? ''
    );
  }

  function updateButton(): HTMLButtonElement | null {
    return fixture.nativeElement.querySelector('button.btn-primary');
  }

  it('should load the races', () => {
    render();

    expect(racesFacade.loadRaces).toHaveBeenCalledTimes(1);
  });

  it('should show the page header for the results', () => {
    const element = render();

    expect(element.querySelector('app-page-header h1')?.textContent).toBe('races.results.title');
  });

  it('should load and show the results of the newest finished race', () => {
    render();

    expect(resultFacade.loadResultsOfRace).toHaveBeenCalledOnceWith('race-2025');
    expect(resultFacade.results$).toHaveBeenCalledWith('race-2025');
    expect(teamNames()).toEqual(['Paddel Power', 'Wasserratten']);
  });

  // Known issue: the child emits the selected race synchronously during the first change detection
  it('should fail the dev mode check when the races are already loaded on the first rendering', () => {
    races$.next([race2024, race2025]);
    fixture = TestBed.createComponent(ResultsOverviewComponent);

    expect(() => fixture.detectChanges()).toThrowError(/NG0100/);
  });

  it('should load and show the results of the year chosen in the select box', () => {
    const element = render();

    (element.querySelector('[role="combobox"]') as HTMLElement).click();
    fixture.detectChanges();
    (element.querySelectorAll('[role="option"]')[1] as HTMLElement).click();
    fixture.detectChanges();

    expect(resultFacade.loadResultsOfRace).toHaveBeenCalledWith('race-2024');
    expect(teamNames()).toEqual(['Saale Kanuten']);
  });

  describe('update button', () => {
    it('should not be shown for anonymous users', () => {
      render();

      expect(updateButton()).toBeNull();
    });

    it('should not be shown for users without admin role', () => {
      user$.next(member);

      render();

      expect(updateButton()).toBeNull();
    });

    it('should open the race publish dialog for admins', () => {
      user$.next(admin);
      render();

      expect(updateButton()?.textContent?.trim()).toBe('races.management.button.update');
      updateButton()?.click();

      expect(modalService.open).toHaveBeenCalledOnceWith(jasmine.any(TemplateRef), {
        ariaLabelledBy: 'modal-basic-title',
        size: 'lg',
      });
    });

    it('should close the race publish dialog when it is cancelled', () => {
      user$.next(admin);
      render();
      updateButton()?.click();
      const dialog = modalService.open.calls.mostRecent().args[0] as TemplateRef<{ $implicit: NgbModalRef }>;
      const modalRef = jasmine.createSpyObj<NgbModalRef>('NgbModalRef', ['close']);
      const view = dialog.createEmbeddedView({ $implicit: modalRef });
      view.detectChanges();

      const racePublish = view.rootNodes.find(node => node instanceof HTMLElement) as HTMLElement;
      racePublish.querySelector<HTMLButtonElement>('button.btn-outline-secondary')?.click();

      expect(modalRef.close).toHaveBeenCalledTimes(1);
      view.destroy();
    });
  });

  describe('pictures', () => {
    it('should show the pictures of the selected race year', () => {
      const element = render();

      expect(accountFacade.getRacePictures).toHaveBeenCalledWith('2025');
      expect(element.querySelector('app-pictures gallery')).not.toBeNull();
    });

    it('should not show pictures on mobile devices', () => {
      const element = render(767);

      expect(element.querySelector('app-pictures')).toBeNull();
    });

    it('should not show the pictures section without pictures', () => {
      accountFacade.getRacePictures.and.returnValue(of([]));

      const element = render();

      expect(element.querySelector('app-pictures')).toBeNull();
    });
  });
});
