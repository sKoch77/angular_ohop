import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { TranslateService } from '@ngx-translate/core';
import { failureMessage, successMessage } from './messages.actions';
import { map, tap } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

@Injectable()
export class MessageEffects {
  private actions$ = inject(Actions);
  private toastr = inject(ToastrService);
  private translateService = inject(TranslateService);

  showMessage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(successMessage),
        map(action => action.payload.message),
        tap(message => this.toastr.success(this.translateService.instant(message)))
      ),
    { dispatch: false }
  );

  showErrorMessage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(failureMessage),
        map(action => action.payload.message),
        tap(message => this.toastr.success(this.translateService.instant(message)))
      ),
    { dispatch: false }
  );
}
