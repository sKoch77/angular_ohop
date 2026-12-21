import { DOCUMENT } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { ImprintComponent } from './imprint.component';

describe('ImprintComponent', () => {
  let fixture: ComponentFixture<ImprintComponent>;
  let fakeDocument: { location: { href: string } };

  beforeEach(async () => {
    fakeDocument = { location: { href: '' } };

    await TestBed.configureTestingModule({
      imports: [ImprintComponent],
      providers: [provideTranslateService(), provideRouter([])],
    })
      .overrideComponent(ImprintComponent, {
        add: { providers: [{ provide: DOCUMENT, useValue: fakeDocument }] },
      })
      .compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'imprint.subtitle1.subtitle2.content': 'Jenaer Kanu- und Rudervereinigung<br>Vertreten durch',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(ImprintComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function emailLinks(): HTMLAnchorElement[] {
    return Array.from(element().querySelectorAll<HTMLAnchorElement>('a.email-link'));
  }

  it('should show the imprint page header', () => {
    expect(element().querySelector('app-page-header h1')?.textContent).toBe('general.imprint.link');
  });

  it('should show the section titles', () => {
    const titles = Array.from(element().querySelectorAll('section > app-page-section-title .subheader-text')).map(
      title => title.textContent
    );

    expect(titles).toEqual(['imprint.subtitle1.title', 'imprint.subtitle2.title']);
  });

  it('should show the email addresses of the chairman and the organizer', () => {
    expect(emailLinks().map(link => link.textContent?.trim())).toEqual([
      'vorsitzender@jkrv.de',
      'info@one-hour-of-power.de',
    ]);
  });

  it('should not expose the email addresses as mailto links in the markup', () => {
    emailLinks().forEach(link => expect(link.getAttribute('href')).not.toContain('mailto'));
  });

  it('should open the mail program with the email address of the chairman on click', () => {
    emailLinks()[0].click();

    expect(fakeDocument.location.href).toBe('mailto:vorsitzender@jkrv.de');
  });

  it('should open the mail program with the email address of the organizer on click', () => {
    emailLinks()[1].click();

    expect(fakeDocument.location.href).toBe('mailto:info@one-hour-of-power.de');
  });

  it('should render the responsible club as html', () => {
    const responsible = element().querySelector('address p');

    expect(responsible?.querySelector('br')).not.toBeNull();
    expect(responsible?.textContent).toBe('Jenaer Kanu- und RudervereinigungVertreten durch');
  });

  it('should show the disclaimer paragraphs', () => {
    const headings = Array.from(element().querySelectorAll('section.imprint-container.pb-4 .imprint-slot h5')).map(
      heading => heading.textContent?.trim()
    );

    expect(headings).toEqual([
      'imprint.subtitle2.subtitle1.title',
      'imprint.subtitle2.subtitle2.title',
      'imprint.subtitle2.subtitle3.title',
    ]);
  });
});
