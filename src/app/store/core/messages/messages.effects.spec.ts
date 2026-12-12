import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ReplaySubject } from 'rxjs';
import { successMessage } from './messages.actions';
import { MessageEffects } from './messages.effects';

describe('MessageEffects', () => {
  it('should translate and show a success notification', () => {
    const actions$ = new ReplaySubject<Action>(1);
    const toastr = jasmine.createSpyObj<ToastrService>('ToastrService', ['success']);
    const translation = jasmine.createSpyObj<TranslateService>('TranslateService', ['instant']);
    translation.instant.and.returnValue('Gespeichert');
    TestBed.configureTestingModule({
      providers: [
        MessageEffects,
        provideMockActions(() => actions$),
        { provide: ToastrService, useValue: toastr },
        { provide: TranslateService, useValue: translation },
      ],
    });

    TestBed.inject(MessageEffects).showMessage$.subscribe();
    actions$.next(successMessage({ message: 'save.success' }));

    expect(translation.instant).toHaveBeenCalledOnceWith('save.success');
    expect(toastr.success).toHaveBeenCalledOnceWith('Gespeichert');
  });
});
