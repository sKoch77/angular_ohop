import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, HostListener } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-back-to-top',
  templateUrl: './back-to-top.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslateModule],
})
export class BackToTopComponent {
  isVisible = false;

  jump() {
    window.scrollTo(0, 0);
  }

  private hide() {
    this.isVisible = false;
  }

  private show() {
    this.isVisible = true;
  }

  @HostListener('window:scroll') onWindowScroll() {
    if (window.scrollY < 300) {
      this.hide();
    } else {
      this.show();
    }
  }
}
