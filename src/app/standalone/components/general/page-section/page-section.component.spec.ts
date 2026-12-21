import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { PageSectionComponent } from './page-section.component';

@Component({
  imports: [PageSectionComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <app-page-section [subtitle]="$any(subtitle)" [showDivider]="showDivider">
      <p class="projected">Inhalt</p>
    </app-page-section>
  `,
})
class HostComponent {
  subtitle?: string = 'chats.guest-book.table.title';
  showDivider = true;
}

describe('PageSectionComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [HostComponent],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'chats.guest-book.table.title': 'Einträge' });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(HostComponent);
  });

  function render(host: Partial<HostComponent> = {}): HTMLElement {
    Object.assign(fixture.componentInstance, host);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.section-wrapper');
  }

  it('should show the translated subtitle', () => {
    expect(render().querySelector('app-page-section-title .subheader-text')?.textContent).toBe('Einträge');
  });

  it('should show untranslatable subtitles as they are', () => {
    const section = render({ subtitle: 'Pension am See' });

    expect(section.querySelector('app-page-section-title .subheader-text')?.textContent).toBe('Pension am See');
  });

  it('should not render a title without subtitle', () => {
    expect(render({ subtitle: undefined }).querySelector('app-page-section-title')).toBeNull();
  });

  it('should show the projected content between title and divider', () => {
    const children = Array.from(render().children).map(child => child.tagName.toLowerCase() + '.' + child.className);

    expect(children).toEqual(['app-page-section-title.', 'p.projected', 'div.section-divider']);
  });

  it('should show a divider by default', () => {
    const sectionFixture = TestBed.createComponent(PageSectionComponent);
    sectionFixture.detectChanges();

    expect(sectionFixture.nativeElement.querySelector('.section-divider')).not.toBeNull();
  });

  it('should hide the divider when requested', () => {
    expect(render({ showDivider: false }).querySelector('.section-divider')).toBeNull();
  });
});
