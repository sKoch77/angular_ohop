import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InterpolationParameters, provideTranslateService, TranslateService } from '@ngx-translate/core';
import { TranslateHtmlPipe } from './translate-html.pipe';

@Component({
  imports: [TranslateHtmlPipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p [innerHTML]="key() | translateHtml: params()"></p>`,
})
class HostComponent {
  readonly key = signal('teams.delete');
  readonly params = signal<InterpolationParameters | undefined>(undefined);
}

describe('TranslateHtmlPipe', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'teams.delete': 'Team <b>{{name}}</b> löschen?',
      'teams.year': 'Team <b>{{team.name}}</b> aus {{year}} entfernen?',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(HostComponent);
  });

  function render(key: string, params?: InterpolationParameters): HTMLParagraphElement {
    fixture.componentInstance.key.set(key);
    fixture.componentInstance.params.set(params);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('p');
  }

  it('should keep the markup of the translation', () => {
    expect(render('teams.delete', { name: 'Wikinger' }).innerHTML).toBe('Team <b>Wikinger</b> löschen?');
  });

  it('should render markup in parameters as plain text', () => {
    const element = render('teams.delete', { name: '<a href="https://evil.example">Anmelden</a> & Co' });

    expect(element.querySelector('a')).toBeNull();
    expect(element.querySelector('b')?.textContent).toBe('<a href="https://evil.example">Anmelden</a> & Co');
  });

  it('should escape nested parameters and keep other values', () => {
    const element = render('teams.year', { team: { name: '<i>Wikinger</i>' }, year: 2026 });

    expect(element.querySelector('i')).toBeNull();
    expect(element.textContent).toBe('Team <i>Wikinger</i> aus 2026 entfernen?');
  });

  it('should translate without parameters', () => {
    expect(render('teams.delete').innerHTML).toBe('Team <b>{{name}}</b> löschen?');
  });
});
