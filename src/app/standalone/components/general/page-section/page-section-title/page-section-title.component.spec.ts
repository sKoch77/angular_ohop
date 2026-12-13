import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { PageSectionTitleComponent } from './page-section-title.component';

describe('PageSectionTitleComponent', () => {
  let fixture: ComponentFixture<PageSectionTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [PageSectionTitleComponent],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'races.publish.title': 'Rennen {{year}} veröffentlichen',
      'races.time.title': 'Zeit für <b>{{teamName}}</b>',
      'races.list.title': 'Alle Rennen',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(PageSectionTitleComponent);
  });

  function render(inputs: { title: string; titleAttachment?: Record<string, string | number> }): HTMLElement {
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.subheader-text');
  }

  it('should show the translated title', () => {
    expect(render({ title: 'races.list.title' }).textContent).toBe('Alle Rennen');
  });

  it('should show untranslatable titles as they are', () => {
    expect(render({ title: 'One Hour of Power' }).textContent).toBe('One Hour of Power');
  });

  it('should fill the placeholders of the title with the attachment', () => {
    expect(render({ title: 'races.publish.title', titleAttachment: { year: 2026 } }).textContent).toBe(
      'Rennen 2026 veröffentlichen'
    );
  });

  it('should render html in the title', () => {
    const title = render({ title: 'races.time.title', titleAttachment: { teamName: 'Drachen' } });

    expect(title.querySelector('b')?.textContent).toBe('Drachen');
  });

  it('should follow changes of the attachment', () => {
    const title = render({ title: 'races.publish.title', titleAttachment: { year: 2026 } });

    fixture.componentRef.setInput('titleAttachment', { year: 2027 });
    fixture.detectChanges();

    expect(title.textContent).toBe('Rennen 2027 veröffentlichen');
  });
});
