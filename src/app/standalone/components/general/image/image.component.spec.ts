import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { ConfigurationsFacade } from '../../../../core/facades/configurations.facade';
import { ImageComponent } from './image.component';

describe('ImageComponent', () => {
  let fixture: ComponentFixture<ImageComponent>;
  let baseURL$: BehaviorSubject<string | undefined>;

  beforeEach(async () => {
    baseURL$ = new BehaviorSubject<string | undefined>('http://api');

    await TestBed.configureTestingModule({
      imports: [ImageComponent],
      providers: [provideTranslateService(), { provide: ConfigurationsFacade, useValue: { baseURL$ } }],
    }).compileComponents();

    fixture = TestBed.createComponent(ImageComponent);
  });

  function render(inputs: Partial<Record<keyof ImageComponent, unknown>> = {}): HTMLImageElement {
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('img');
  }

  describe('source', () => {
    it('should load images uploaded to the backend via the file endpoint', () => {
      expect(render({ imageName: 'pension.jpg' }).getAttribute('src')).toBe('http://api/files/pension.jpg');
    });

    it('should load images from the application assets', () => {
      expect(render({ imagePath: 'logos/jkrv_logo.png' }).getAttribute('src')).toBe('assets/img/logos/jkrv_logo.png');
    });

    it('should prefer the asset path over the image name', () => {
      const image = render({ imagePath: 'logos/jkrv_logo.png', imageName: 'pension.jpg' });

      expect(image.getAttribute('src')).toBe('assets/img/logos/jkrv_logo.png');
    });

    it('should use the given source when neither asset path nor image name is set', () => {
      expect(render({ src: 'https://example.com/teaser.png' }).getAttribute('src')).toBe(
        'https://example.com/teaser.png'
      );
    });

    it('should use the image name relative to the application when no base url is configured', () => {
      baseURL$.next(undefined);

      expect(render({ imageName: 'pension.jpg' }).getAttribute('src')).toBe('pension.jpg');
    });

    it('should follow changes of the configured base url', () => {
      const image = render({ imageName: 'pension.jpg' });

      baseURL$.next('https://backend.example.com');
      fixture.detectChanges();

      expect(image.getAttribute('src')).toBe('https://backend.example.com/files/pension.jpg');
    });
  });

  describe('appearance', () => {
    it('should use full width and automatic height by default', () => {
      const image = render({ imagePath: 'logos/jkrv_logo.png' });

      expect(image.style.width).toBe('100%');
      expect(image.style.height).toBe('auto');
    });

    it('should apply the given size and css class', () => {
      const image = render({ imagePath: 'logos/jkrv_logo.png', width: 'auto', height: '50px', cssClass: 'img-fluid' });

      expect(image.style.width).toBe('auto');
      expect(image.style.height).toBe('50px');
      expect(image.classList).toContain('img-fluid');
    });

    it('should use the translated alternative text', () => {
      expect(render({ imagePath: 'logos/jkrv_logo.png' }).alt).toBe('articles.image.alt.text');
    });
  });
});
