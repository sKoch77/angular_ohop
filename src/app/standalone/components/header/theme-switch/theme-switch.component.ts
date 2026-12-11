import { AsyncPipe, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { combineLatest, map } from 'rxjs';

import { ThemeFacade } from '../../../../core/facades/theme.facade';
import { ThemeId } from '../../../../models/theme/theme.model';

@Component({
  selector: 'app-theme-switch',
  standalone: true,
  templateUrl: './theme-switch.component.html',
  styleUrls: ['./theme-switch.component.scss'],
  imports: [AsyncPipe, NgClass, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSwitchComponent {
  private themeFacade = inject(ThemeFacade);

  options$ = combineLatest([this.themeFacade.themes$, this.themeFacade.activeTheme$]).pipe(
    map(([themes, activeTheme]) => themes.map(theme => ({ ...theme, active: theme.id === activeTheme })))
  );

  chooseTheme(theme: ThemeId): void {
    this.themeFacade.chooseTheme(theme);
  }
}
