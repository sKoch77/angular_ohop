import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { getAllResultsOfRace, loadResultsOfRace, setResultOfRace } from '../../store/core/results';
import { ResultState } from '../../store/core/results/results.reducer';
import { Result } from '../../models/results/results.model';

@Injectable({ providedIn: 'root' })
export class ResultFacade {
  private store = inject<Store<{ results: ResultState }>>(Store);

  results$ = (id: string) => this.store.pipe(select(getAllResultsOfRace(id)));

  loadResultsOfRace(id: string) {
    this.store.dispatch(loadResultsOfRace({ id }));
  }

  setResult(result: Result) {
    this.store.dispatch(setResultOfRace({ result }));
  }
}
