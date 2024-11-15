import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { HttpError } from '../models/http-error/http-error.model';
import { LANGUAGE_TYPE, LanguageType } from './db-event.types';

export function mapErrorToAction<S, T>(actionType: (props: { error: HttpError }) => T, extras?: object) {
  return (source$: Observable<S | T>) =>
    source$.pipe(
      catchError((error: HttpError) => {
        if (error.name !== 'HttpErrorResponse') {
          // rethrow runtime errors
          return throwError(() => error);
        }
        const errorAction = actionType({ error, ...extras });
        return of(errorAction);
      })
    );
}

export function getLanguageType(locale: string): LanguageType {
  return LANGUAGE_TYPE.de_DE === locale ? LANGUAGE_TYPE.de_DE : LANGUAGE_TYPE.en_US;
}
