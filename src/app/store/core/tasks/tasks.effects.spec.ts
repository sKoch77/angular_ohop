import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take, toArray } from 'rxjs';
import { TasksService } from '../../../services/tasks/tasks.service';
import { successMessage } from '../messages';
import { deleteAllProjectTasks, deleteAllProjectTaskSuccessful } from './tasks.actions';
import { TasksEffects } from './tasks.effects';

describe('TasksEffects', () => {
  it('should signal project task deletion even when there are no tasks', done => {
    const actions$ = new ReplaySubject<Action>(1);
    const service = jasmine.createSpyObj<TasksService>('TasksService', ['deleteAllTasks']);
    service.deleteAllTasks.and.returnValue(of([]));
    TestBed.configureTestingModule({
      providers: [TasksEffects, provideMockActions(() => actions$), { provide: TasksService, useValue: service }],
    });
    TestBed.inject(TasksEffects)
      .deleteProjectTasks$.pipe(take(2), toArray())
      .subscribe(actions => {
        expect(service.deleteAllTasks).toHaveBeenCalledOnceWith([]);
        expect(actions).toEqual([
          deleteAllProjectTaskSuccessful({ projectId: 'p1' }),
          successMessage({ message: 'tasks.delete-all.success' }),
        ]);
        done();
      });
    actions$.next(deleteAllProjectTasks({ id: 'p1', tasksIds: [] }));
  });
});
