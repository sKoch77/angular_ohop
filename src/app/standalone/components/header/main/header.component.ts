import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageSwitchComponent } from '../language-switch/language-switch.component';
import { LoginComponent } from '../login/login.component';
import { BackToTopComponent } from '../../general/back-to-top/back-to-top.component';
import { NavigationComponent } from '../navigation/navigation.component';
import { ImageComponent } from '../../general/image/image.component';
import { RacesFacade } from '../../../../core/facades/races.facade';
import { ThemeSwitchComponent } from '../theme-switch/theme-switch.component';

const importComponents = [
  LanguageSwitchComponent,
  ThemeSwitchComponent,
  LoginComponent,
  NavigationComponent,
  ImageComponent,
];
const importModules = [CommonModule, TranslatePipe, BackToTopComponent];

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...importComponents, ...importModules],
})
export class HeaderComponent implements OnInit {
  private racesFacade = inject(RacesFacade);

  instagram_url: string = 'https://www.instagram.com/onehourofpower/';
  youtube_url: string = 'https://www.youtube.com/@DracoJenensis';

  ngOnInit(): void {
    this.racesFacade.loadRaceRegistrations();
  }
}
