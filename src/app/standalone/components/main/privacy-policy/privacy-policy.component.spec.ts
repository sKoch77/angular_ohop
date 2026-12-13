import { DOCUMENT } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { PrivacyPolicyComponent } from './privacy-policy.component';

describe('PrivacyPolicyComponent', () => {
  let fixture: ComponentFixture<PrivacyPolicyComponent>;
  let fakeDocument: { location: { href: string } };

  beforeEach(async () => {
    fakeDocument = { location: { href: '' } };

    await TestBed.configureTestingModule({
      imports: [PrivacyPolicyComponent],
      providers: [provideTranslateService(), provideRouter([])],
    })
      .overrideComponent(PrivacyPolicyComponent, {
        add: { providers: [{ provide: DOCUMENT, useValue: fakeDocument }] },
      })
      .compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'privacy-policy.content1.legal-bases': '<strong>Art. 6 Abs. 1 lit. a DSGVO</strong> Einwilligung',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(PrivacyPolicyComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  it('should show the privacy policy page header with the date of the last revision', () => {
    const header = element().querySelector('app-page-header');

    expect(header?.querySelector('h1')?.textContent).toBe('general.privacy-policy.link');
    expect(header?.querySelector('.cursive-text')?.textContent).toBe('privacy-policy.last-revision.text');
  });

  it('should show all sections in the given order', () => {
    const titles = Array.from(element().querySelectorAll('.privacy-policy-slot .subheader-text')).map(
      title => title.textContent
    );

    expect(titles).toEqual([
      'privacy-policy.sub-title.overview-processing',
      'privacy-policy.sub-title.legal-bases',
      'privacy-policy.title.hosting',
      'privacy-policy.title.user-account',
      'privacy-policy.title.event-registration',
      'privacy-policy.title.email',
      'privacy-policy.title.cookies',
      'privacy-policy.title.backend',
      'privacy-policy.title.data-transfer',
      'privacy-policy.title.rights',
      'privacy-policy.title.data-security',
      'privacy-policy.title.change-dsgvo',
      'privacy-policy.title.contact',
    ]);
  });

  it('should render translated legal texts as html', () => {
    const legalBasis = element().querySelectorAll('.privacy-policy-slot')[1].querySelector('li');

    expect(legalBasis?.querySelector('strong')?.textContent).toBe('Art. 6 Abs. 1 lit. a DSGVO');
    expect(legalBasis?.textContent).toBe('Art. 6 Abs. 1 lit. a DSGVO Einwilligung');
  });

  it('should show the contact email address without exposing a mailto link in the markup', () => {
    const link = element().querySelector<HTMLAnchorElement>('.privacy-policy-slot:last-child a.email-link');

    expect(link?.textContent?.trim()).toBe('info@one-hour-of-power.de');
    expect(link?.getAttribute('href')).not.toContain('mailto');
  });

  it('should open the mail program with the contact email address on click', () => {
    element().querySelector<HTMLAnchorElement>('.privacy-policy-slot:last-child a.email-link')?.click();

    expect(fakeDocument.location.href).toBe('mailto:info@one-hour-of-power.de');
  });
});
