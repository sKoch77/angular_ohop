import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BackToTopComponent } from './back-to-top.component';

describe('BackToTopComponent', () => {
  let fixture: ComponentFixture<BackToTopComponent>;
  let scrollY: jasmine.Spy<() => number>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [BackToTopComponent],
    }).compileComponents();

    scrollY = spyOnProperty(window, 'scrollY').and.returnValue(0);
    fixture = TestBed.createComponent(BackToTopComponent);
    fixture.detectChanges();
  });

  function button(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button');
  }

  function scrollTo(position: number): void {
    scrollY.and.returnValue(position);
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
  }

  it('should be hidden initially', () => {
    expect(button().style.display).toBe('none');
  });

  it('should show the button after scrolling down at least 300px', () => {
    scrollTo(300);

    expect(button().style.display).toBe('block');
  });

  it('should keep the button hidden when scrolling less than 300px', () => {
    scrollTo(299);

    expect(button().style.display).toBe('none');
  });

  it('should hide the button again after scrolling back to the top', () => {
    scrollTo(800);
    scrollTo(100);

    expect(button().style.display).toBe('none');
  });

  it('should scroll to the top of the page on click', () => {
    const scrollToSpy = spyOn(window, 'scrollTo');

    button().click();

    expect(scrollToSpy).toHaveBeenCalledOnceWith(0, 0);
  });

  it('should use the translated title', () => {
    expect(button().title).toBe('general.back-to-top');
  });
});
