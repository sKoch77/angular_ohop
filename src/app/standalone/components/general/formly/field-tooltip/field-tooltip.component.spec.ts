import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService } from '@ngx-translate/core';
import { FieldTooltipComponent } from './field-tooltip.component';

describe('FieldTooltipComponent', () => {
  let fixture: ComponentFixture<FieldTooltipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [FieldTooltipComponent],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    fixture = TestBed.createComponent(FieldTooltipComponent);
  });

  afterEach(() => fixture.destroy());

  function render(tooltipInfo: ReturnType<FieldTooltipComponent['tooltipInfo']> | undefined): HTMLElement {
    fixture.componentRef.setInput('tooltipInfo', tooltipInfo);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function link(element: HTMLElement): HTMLAnchorElement | null {
    return element.querySelector('a');
  }

  function popover(): HTMLElement | null {
    return document.querySelector('ngb-popover-window');
  }

  it('should render nothing without tooltip info', () => {
    expect(link(render(undefined))).toBeNull();
  });

  it('should show the translated link text with an info icon', () => {
    const anchor = link(render({ link: 'registration.privacy.link', text: 'registration.privacy.text' }));

    expect(anchor?.textContent?.trim()).toBe('registration.privacy.link');
    expect(anchor?.querySelector('i.bi-info-circle')).not.toBeNull();
  });

  it('should apply the given css classes to the link and the icon', () => {
    const anchor = link(render({ link: 'link', text: 'text', class: 'small text-muted', iconSize: 'fs-5' }));

    expect(anchor?.classList).toContain('small');
    expect(anchor?.classList).toContain('text-muted');
    expect(anchor?.querySelector('i')?.classList).toContain('fs-5');
  });

  it('should not show the popover before the link is clicked', () => {
    render({ link: 'link', text: 'text' });

    expect(popover()).toBeNull();
  });

  it('should show the translated text and title in a popover on click', () => {
    const anchor = link(
      render({ link: 'link', text: 'registration.privacy.text', title: 'registration.privacy.title' })
    );

    anchor?.click();
    fixture.detectChanges();

    expect(popover()?.querySelector('.popover-body')?.textContent?.trim()).toBe('registration.privacy.text');
    expect(popover()?.querySelector('.popover-header')?.textContent?.trim()).toBe('registration.privacy.title');
  });

  it('should render html in the popover text', () => {
    const anchor = link(render({ link: 'link', text: 'Siehe <b>Datenschutz</b>' }));

    anchor?.click();
    fixture.detectChanges();

    expect(popover()?.querySelector('.popover-body b')?.textContent).toBe('Datenschutz');
  });

  it('should show the popover without header when no title is given', () => {
    const anchor = link(render({ link: 'link', text: 'text' }));

    anchor?.click();
    fixture.detectChanges();

    expect(popover()).not.toBeNull();
    expect(popover()?.querySelector('.popover-header')).toBeNull();
  });
});
