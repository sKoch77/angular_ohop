import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { StatisticsState } from '../../store/core/statistics/statistics.reducer';
import { getAllRacesStatistics, getAllTeamsStatistics, loadStatistics } from '../../store/core/statistics';

@Injectable({ providedIn: 'root' })
export class StatisticsFacade {
  private store = inject<Store<{ statistics: StatisticsState }>>(Store);

  raceStatistics$ = this.store.pipe(select(getAllRacesStatistics));
  teamStatistics$ = this.store.pipe(select(getAllTeamsStatistics));

  loadStatistics() {
    this.store.dispatch(loadStatistics());
  }
}
