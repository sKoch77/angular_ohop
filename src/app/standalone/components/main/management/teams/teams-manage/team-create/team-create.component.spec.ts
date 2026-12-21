import { ApplicationRef, importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { TeamCreateComponent } from './team-create.component';

describe('TeamCreateComponent', () => {
  let fixture: ComponentFixture<TeamCreateComponent>;
  let teamsFacade: jasmine.SpyObj<TeamsFacade>;
  let modalService: NgbModal;

  beforeEach(async () => {
    teamsFacade = jasmine.createSpyObj<TeamsFacade>('TeamsFacade', ['createTeam']);

    await TestBed.configureTestingModule({
      imports: [TeamCreateComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: TeamsFacade, useValue: teamsFacade },
      ],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);

    fixture = TestBed.createComponent(TeamCreateComponent);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function input(placeholder: string): HTMLInputElement {
    return element().querySelector(`input[placeholder="${placeholder}"]`) as HTMLInputElement;
  }

  function enter(placeholder: string, value: string): void {
    input(placeholder).value = value;
    input(placeholder).dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function button(text: string): HTMLButtonElement {
    return Array.from(element().querySelectorAll<HTMLButtonElement>('.btn-group-equal button')).find(
      candidate => candidate.textContent?.trim() === text
    ) as HTMLButtonElement;
  }

  function openConfirmation(): void {
    button('general.create').click();
    TestBed.inject(ApplicationRef).tick();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function modalButtons(): HTMLButtonElement[] {
    return Array.from(modal()?.querySelectorAll<HTMLButtonElement>('.modal-footer button') ?? []);
  }

  function modalButton(text: string): HTMLButtonElement {
    return modalButtons().find(candidate => candidate.textContent?.trim() === text) as HTMLButtonElement;
  }

  function terminatedCount(): () => number {
    let count = 0;
    fixture.componentInstance.terminated.subscribe(() => count++);
    return () => count;
  }

  it('should show the heading, the description and all team fields', () => {
    expect(element().querySelector('app-page-section-title')?.textContent?.trim()).toBe(
      'teams.management.title.create'
    );
    expect(element().querySelector('.create-team-slot > p')?.textContent).toBe('teams.management.description.create');
    expect(
      Array.from(element().querySelectorAll<HTMLInputElement>('formly-form input')).map(field => field.placeholder)
    ).toEqual([
      'general.name',
      'teams.club',
      'general.email',
      'https://example.com',
      'teams.coefficient',
      'teams.arrivaldistance',
    ]);
  });

  it('should emit terminated without creating a team when canceling', () => {
    const terminated = terminatedCount();

    button('general.cancel').click();

    expect(terminated()).toBe(1);
    expect(teamsFacade.createTeam).not.toHaveBeenCalled();
  });

  it('should ask for confirmation showing the entered data', () => {
    enter('general.name', 'Wikinger');
    enter('teams.club', 'KC Jena');

    openConfirmation();

    expect(modal()?.querySelector('.confirmation-dialog-header .modal-title')?.textContent?.trim()).toBe(
      'teams.management.create.confirmation.title.success'
    );
    expect(modal()?.querySelector('app-team-confirmation-dialog p')?.textContent).toBe(
      'teams.management.create.modal.description'
    );
    expect(modal()?.querySelector('app-team-confirmation-dialog li')?.textContent).toBe('teams.name:Wikinger');
    expect(modalButtons().map(candidate => candidate.textContent?.trim())).toEqual([
      'general.cancel',
      'general.create',
    ]);
  });

  it('should create the team with the entered data after confirming', async () => {
    const terminated = terminatedCount();
    enter('general.name', 'Wikinger');
    enter('teams.club', 'KC Jena');
    enter('general.email', 'team@example.com');
    enter('https://example.com', 'https://wikinger.de');
    enter('teams.coefficient', '1.25');
    enter('teams.arrivaldistance', '120');
    openConfirmation();

    modalButton('general.create').click();
    await fixture.whenStable();

    expect(teamsFacade.createTeam).toHaveBeenCalledOnceWith({
      name: 'Wikinger',
      club: 'KC Jena',
      id: '',
      registered: 'false',
      contact: 'team@example.com',
      arrivalDistance: 120,
      homepage: 'https://wikinger.de',
      coefficient: 1.25,
    });
    expect(terminated()).toBe(1);
    expect(modal()).toBeNull();
  });

  it('should close the confirmation without creating a team when canceling it', async () => {
    const terminated = terminatedCount();
    enter('general.name', 'Wikinger');
    enter('teams.club', 'KC Jena');
    openConfirmation();

    modalButton('general.cancel').click();
    await fixture.whenStable();

    expect(teamsFacade.createTeam).not.toHaveBeenCalled();
    expect(terminated()).toBe(0);
    expect(modal()).toBeNull();
  });

  it('should show an error dialog without create option for an invalid form', () => {
    enter('general.name', 'Wikinger');
    enter('general.email', 'keine-mail');

    openConfirmation();
    fixture.detectChanges();

    expect(
      modal()?.querySelector('.confirmation-dialog-validation-error-header .modal-title')?.textContent?.trim()
    ).toBe('general.form.invalid.title');
    expect(modal()?.querySelectorAll('app-team-confirmation-dialog li.text-danger').length).toBe(2);
    expect(modalButtons().map(candidate => candidate.textContent?.trim())).toEqual(['general.cancel']);
    expect(input('teams.club').classList).toContain('is-invalid');
  });
});
