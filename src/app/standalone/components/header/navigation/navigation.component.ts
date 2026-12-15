import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { AuthFacade } from '../../../../core/facades/auth.facade';
import { User } from '../../../../models/users/users.model';
import { Router, RouterModule } from '@angular/router';

const importModules = [CommonModule, TranslatePipe, RouterModule];

@Component({
  selector: 'app-navigation',
  styleUrls: ['./navigation.component.scss'],
  templateUrl: './navigation.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...importModules],
})
export class NavigationComponent implements OnInit {
  private authFacade = inject(AuthFacade);
  private router = inject(Router);

  user$!: Observable<User | undefined>;

  ngOnInit(): void {
    this.user$ = this.authFacade.user$;
  }

  closeOffcanvasAndNavigate(route: string, fragment: string): void {
    // Navigate to the route with fragment
    this.router.navigate([route], { fragment });

    // Manually close the offcanvas by triggering the close button
    setTimeout(() => {
      const closeButton = document.querySelector('[data-bs-dismiss="offcanvas"]') as HTMLElement;
      if (closeButton) {
        closeButton.click();
      }
    }, 100);
  }
}
